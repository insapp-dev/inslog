"use client";

import { useEffect, useMemo, useState } from "react";
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import type { Block, PartialBlock } from "@blocknote/core";
import { sanitizeBlocks } from "@/lib/blocks-sanitize";
import { blocksToLines } from "@/lib/block-text";
import EditorErrorBoundary from "@/components/EditorErrorBoundary";
import "@blocknote/core/fonts/inter.css";
import "@blocknote/mantine/style.css";

// 只读正文：把库里存的块原样渲染出来，不带工具栏、不可编辑
// BlockNote 依赖浏览器 API，必须等挂载后再创建编辑器，否则服务端渲染会报 window is not defined
export default function PostBody({ blocks }: { blocks: Block[] }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return null;
  // 万一编辑器仍渲染失败，降级成纯文本，读者至少还能看到正文。
  return (
    <EditorErrorBoundary
      fallback={
        <div className="bn-readonly">
          {blocksToLines(blocks).map((line, i) => (
            <p key={i}>{line || "\u00a0"}</p>
          ))}
        </div>
      }
    >
      <ReadonlyEditor blocks={blocks} />
    </EditorErrorBoundary>
  );
}

function ReadonlyEditor({ blocks }: { blocks: Block[] }) {
  const [dark, setDark] = useState(false);
  // 和编辑页共用同一套清洗：库里的坏块不能让只读页也崩成 "can't load"。
  const safeBlocks = useMemo(() => sanitizeBlocks(blocks), [blocks]);
  const editor = useCreateBlockNote({
    // BlockNote 的 initialContent 不能是空数组（传 [] 会抛错），
    // 空文章传 undefined，让它自己生成一个空段落。
    initialContent:
      safeBlocks.length > 0 ? (safeBlocks as PartialBlock[]) : undefined,
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => setDark(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  return (
    <div
      className="bn-readonly"
      data-mantine-color-scheme={dark ? "dark" : "light"}
      data-bs-theme={dark ? "dark" : "light"}
    >
      <BlockNoteView
        editor={editor}
        editable={false}
        theme={dark ? "dark" : "light"}
      />
    </div>
  );
}
