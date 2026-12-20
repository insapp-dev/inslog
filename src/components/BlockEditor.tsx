"use client";

import { useEffect, useMemo, useState } from "react";
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import type { Block, PartialBlock } from "@blocknote/core";
import { prepareImage } from "@/lib/image-compress";
import { uploadFile, type ClientStorageProvider } from "@/lib/upload-client";
import { sanitizeBlocks, editorSchema } from "@/lib/blocks-sanitize";
import "@blocknote/core/fonts/inter.css";
import "@blocknote/mantine/style.css";
import { useT } from "@/components/i18n-provider";

type Props = {
  initialBlocks: Block[];
  onChange: (blocks: Block[]) => void;
  /** 图片存储方案，由服务端读配置后传下来 */
  storageProvider: ClientStorageProvider;
};

// BlockNote 编辑器：内容一变就把当前块数组交给父组件，什么时候写库由父组件决定
export default function BlockEditor({
  initialBlocks,
  onChange,
  storageProvider,
}: Props) {
  const t = useT();
  const [dark, setDark] = useState(false);
  // 库里的正文可能不符合当前 schema（老版本数据、手工导入、未知块类型等）。
  // 先过一遍清洗，坏块就地降级成安全段落；useMemo 保证只在内容真变了才重算，
  // 否则父组件每次 render 都会把新数组传给 useCreateBlockNote，触发编辑器重建。
  const safeBlocks = useMemo(() => sanitizeBlocks(initialBlocks), [initialBlocks]);
  // 注意：BlockNote 要求 initialContent 是非空数组，新建文章传 [] 会直接抛错。
  // 传 undefined 时它自己会生成一个空段落。
  const editor = useCreateBlockNote({
    schema: editorSchema,
    initialContent:
      safeBlocks.length > 0 ? (safeBlocks as PartialBlock[]) : undefined,
    // 图片/文件/音视频都按当前存储方案上传，数据库里只留 URL。
    // 图片先降采样再走图片通道（10MB）；其余文件不限类型，走附件通道（50MB）。
    uploadFile: async (file: File) => {
      const isImage = file.type.startsWith("image/");
      try {
        if (isImage) {
          // 手机拍的大图先降采样/转 webp，再传
          const prepared = await prepareImage(file);
          return await uploadFile(prepared, storageProvider, "image");
        }
        return await uploadFile(file, storageProvider, "attachment");
      } catch (err) {
        const msg = err instanceof Error ? err.message : "";
        if (msg === "IMAGE_TYPE_NOT_ALLOWED") throw new Error(t("只支持 jpg / png / webp / gif / avif / svg 图片"));
        if (msg === "IMAGE_TOO_LARGE_CLIENT") throw new Error(t("图片超过 10MB，请先压缩"));
        if (msg.includes("[UNAUTHORIZED]")) throw new Error(t("登录已过期，请重新登录后再上传"));
        if (msg.includes("[BAD_TYPE]")) throw new Error(t("只支持图片文件（jpg/png/webp/gif）"));
        if (msg.includes("[TOO_LARGE]")) throw new Error(t(isImage ? "图片超过 10MB，请压缩后再传" : "文件超过 50MB，请换一个再传"));
        if (msg.includes("content type")) throw new Error(t("只支持图片文件（jpg/png/webp/gif）"));
        if (msg.includes("too large")) throw new Error(t(isImage ? "图片超过 10MB，请压缩后再传" : "文件超过 50MB，请换一个再传"));
        throw new Error(msg || t(isImage ? "图片上传失败，请重试" : "文件上传失败，请重试"));
      }
    },
  });

  // 跟随系统夜览模式，避免编辑器在深色页面里出现一整块白
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const explicit = document.documentElement.dataset.theme;
      setDark(explicit === "dark" || (explicit !== "light" && mq.matches));
    };
    apply();
    mq.addEventListener("change", apply);
    // 设置页手动切换外观时也要跟着变
    const observer = new MutationObserver(apply);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => {
      mq.removeEventListener("change", apply);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      className="bn-editor-wrap"
      data-mantine-color-scheme={dark ? "dark" : "light"}
      data-bs-theme={dark ? "dark" : "light"}
    >
      <BlockNoteView
        editor={editor}
        theme={dark ? "dark" : "light"}
        onChange={() => onChange(editor.document)}
      />
    </div>
  );
}
