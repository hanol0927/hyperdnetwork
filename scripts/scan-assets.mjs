// public/images 아래 실제로 존재하는 이미지 파일과 크기를 기록합니다.
// dev / build 전에 자동 실행되며, 이미지 등록 여부와 원본 비율 판단의 기준이 됩니다.
import { readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { imageSize } from "image-size";

const root = join(process.cwd(), "public");
const exts = /\.(png|jpe?g|webp|avif|gif|svg)$/i;
const files = {};

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const s = statSync(p);
    if (s.isDirectory()) walk(p);
    else if (exts.test(name)) {
      const key = "/" + relative(root, p).split(sep).join("/");
      try {
        const { width, height } = imageSize(readFileSync(p));
        files[key] = { w: width ?? 0, h: height ?? 0 };
      } catch {
        files[key] = { w: 0, h: 0 };
      }
    }
  }
}
walk(join(root, "images"));
const sorted = Object.fromEntries(Object.entries(files).sort(([a], [b]) => a.localeCompare(b)));
mkdirSync(join(process.cwd(), "src", "data", "generated"), { recursive: true });
writeFileSync(
  join(process.cwd(), "src", "data", "generated", "asset-manifest.json"),
  JSON.stringify({ files: sorted }, null, 2) + "\n",
);
console.log(`[assets] ${Object.keys(sorted).length}개 이미지 파일 확인`);
