/**
 * 正文块清洗：把库里读出来的 blocks 收敛成 BlockNote 一定能接受的结构。
 *
 * 背景：BlockNote 的 useCreateBlockNote 在渲染阶段同步调用 BlockNoteEditor.create，
 * 只要 initialContent 里有非法块（未知 type、非法 content、坏 styles、null 子节点……），
 * 就会抛 "Error creating document from blocks passed as initialContent"，
 * 页面直接进入 Next.js 的错误页，文章既看不了也编辑不了。
 *
 * 这个文件是「读进来」这一侧的兜底：无论库里存了什么，传给编辑器前先过一遍，
 * 坏块就地降级成安全的段落，尽量保住纯文本，绝不让整页崩掉。
 * 写库那一侧仍然存 BlockNote 自己产出的 editor.document，不在这里改写。
 */

import {
  BlockNoteEditor,
  BlockNoteSchema,
  defaultBlockSpecs,
  type Block,
  type PartialBlock,
} from "@blocknote/core";

// 编辑页用的 schema：去掉待办和折叠块，和 BlockEditor 里保持一致。
// 清洗后的块必须按这个 schema 验证，否则编辑器仍会拒绝。
const blockSpecs = { ...defaultBlockSpecs };
for (const key of ["checkListItem", "toggleListItem"]) {
  delete (blockSpecs as Record<string, unknown>)[key];
}
export const editorSchema = BlockNoteSchema.create({ blockSpecs });
const knownTypes = new Set(Object.keys(blockSpecs));

/** 默认样式白名单。BlockNote 0.57 的 link 是 inline content，不是 style。 */
const STYLE_KEYS = new Set([
  "bold",
  "italic",
  "underline",
  "strike",
  "code",
  "textColor",
  "backgroundColor",
]);

/** 用 BlockNote 自己当裁判：能建出文档才算合法，并顺手拿到规范化后的完整块。 */
function tryCreate(blocks: unknown[]): Block[] | null {
  if (!Array.isArray(blocks) || blocks.length === 0) return null;
  try {
    const editor = BlockNoteEditor.create({
      schema: editorSchema,
      initialContent: blocks as PartialBlock[],
    });
    return editor.document as Block[];
  } catch {
    return null;
  }
}

/** 递归抽取所有可读文本，坏块降级成段落时尽量不丢内容。 */
function extractText(node: unknown): string {
  if (typeof node === "string") return node;
  if (Array.isArray(node)) return node.map(extractText).filter(Boolean).join("");
  if (node && typeof node === "object") {
    const obj = node as Record<string, unknown>;
    let out = typeof obj.text === "string" ? obj.text : "";
    // content/children 是 BlockNote 的嵌套字段；rows/cells 兼容老表格结构。
    for (const key of ["content", "children", "rows", "cells"]) {
      if (obj[key]) out += extractText(obj[key]);
    }
    return out;
  }
  return "";
}

/** 只保留合法的内联样式，类型不对的一律丢掉，避免 "style X not found" 抛错。 */
function cleanStyles(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== "object" || Array.isArray(input)) return {};
  const styles: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (!STYLE_KEYS.has(key)) continue;
    if (key === "textColor" || key === "backgroundColor") {
      if (typeof value === "string") styles[key] = value;
    } else if (typeof value === "boolean") {
      styles[key] = value;
    }
  }
  return styles;
}

/** 清洗单个内联内容：text 和 link 两种，其余（连 esp. 数字/字符串）全部丢弃。 */
function normalizeInline(item: unknown): Record<string, unknown> | null {
  if (!item || typeof item !== "object" || Array.isArray(item)) return null;
  const obj = item as Record<string, unknown>;
  if (obj.type === "text") {
    if (typeof obj.text !== "string") return null;
    return { type: "text", text: obj.text, styles: cleanStyles(obj.styles) };
  }
  if (obj.type === "link") {
    const children = Array.isArray(obj.content)
      ? obj.content.map(normalizeInline).filter(Boolean)
      : [];
    return {
      type: "link",
      href: typeof obj.href === "string" ? obj.href : "",
      content: children,
      styles: cleanStyles(obj.styles),
    };
  }
  return null;
}

/** 把一个块的字段收敛到 schema 接受的范围；递归处理 children。 */
function normalizeBlock(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const type = knownTypes.has(obj.type as string) ? (obj.type as string) : "paragraph";
  const out: Record<string, unknown> = { type };

  // id 合法就保留，让 BlockNote 补一个也行；保留 id 有利于版本对比稳定。
  if (typeof obj.id === "string" && obj.id) out.id = obj.id;
  if (obj.props && typeof obj.props === "object" && !Array.isArray(obj.props)) {
    out.props = obj.props;
  }

  if (typeof obj.content === "string") {
    // 老数据可能把正文存成整段字符串，转成单个文本内联。
    out.content = [{ type: "text", text: obj.content, styles: {} }];
  } else if (Array.isArray(obj.content)) {
    const inlines = obj.content.map(normalizeInline).filter(Boolean);
    if (inlines.length > 0) out.content = inlines;
  }

  if (Array.isArray(obj.children)) {
    const children = obj.children.map(normalizeBlock).filter(Boolean);
    if (children.length > 0) out.children = children;
  }
  return out;
}

/** 任意脏块 → 一个安全的纯文本段落；连文本都没有就放弃这个块。 */
function toTextParagraph(raw: unknown): Record<string, unknown> | null {
  const text = extractText(raw).slice(0, 20000);
  if (!text) return null;
  return { type: "paragraph", content: [{ type: "text", text, styles: {} }] };
}

/**
 * 清洗块数组。返回结果一定可以直接喂给 useCreateBlockNote：
 * - 全部合法时原样快速通过（保住 id / props / 链接 / 表格等所有细节）；
 * - 有坏块时逐块修复，修不好就降级成纯文本段落；
 * - 全部修不好时返回空数组，调用方传 undefined 让编辑器建一个空段落。
 */
export function sanitizeBlocks(raw: unknown): Block[] {
  if (!Array.isArray(raw) || raw.length === 0) return [];

  // 快路径：整篇都合法就直接用，零改动。
  const whole = tryCreate(raw);
  if (whole) return whole;

  const cleaned: unknown[] = [];
  for (const item of raw) {
    // 先原样试单块，能过就保留全部细节。
    let doc = tryCreate([item]);

    // 再按结构清洗后试。
    if (!doc) {
      const normalized = normalizeBlock(item);
      if (normalized) doc = tryCreate([normalized]);
    }

    // 还不行就降级成纯文本段落，保住文字。
    if (!doc) {
      const paragraph = toTextParagraph(item);
      if (paragraph) doc = tryCreate([paragraph]);
    }

    if (doc) cleaned.push(doc[0]);
  }

  if (cleaned.length === 0) return [];
  // 逐块都合法了，合起来再验一次；保险起见失败就退回空，绝不把异常交给渲染。
  return tryCreate(cleaned) ?? [];
}
