/**
 * 生成响应式图片变体与尺寸清单（预生成，产物提交到仓库）。
 *
 *   node scripts/gen-image-variants.mjs
 *
 * 处理的源图：
 *   public/news-*.jpg                 新闻封面/插图（原图 900–1600px，最大 ~456KB）
 *   public/images/catalogue/family-*.webp  产品系列图（统一 1600px 宽）
 *   public/videos/poster-*.webp       新闻视频封面（720px 竖图）
 *   public/canopy-factory.jpg 等      新闻插图
 *
 * 产物：
 *   public/images/news/<name>-<w>.webp     news 变体 360 / 720 / 1080
 *   public/images/catalogue/<name>-<w>.webp family 变体 480 / 760 / 1200
 *   src/data/image-manifest.json           路径 → 原始尺寸 + 变体映射
 *
 * 同时把 news 原图重编码到 1080 宽、150KB 以内（og:image 裁切仍用原图）。
 * 页面渲染通过 src/lib/image-src.ts 读取清单，输出 srcset / width / height。
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, 'public');
const MANIFEST = path.join(ROOT, 'src/data/image-manifest.json');
const MAX_KB = 145;

const GROUPS = [
  {
    dir: PUBLIC,
    sub: 'images/news',
    match: /^news-.+\.(jpg|jpeg|png)$/i,
    widths: [360, 720, 1080],
    recompress: { width: 1080, quality: 74 },
  },
  {
    dir: PUBLIC,
    sub: 'images/news',
    match: /^(?!news-)(canopy-factory|stainless-steel-sheets)\.jpg$/,
    widths: [360, 720, 1080],
    recompress: { width: 1080, quality: 74 },
  },
  {
    dir: path.join(PUBLIC, 'videos'),
    sub: 'images/news',
    match: /^poster-(?!.*-\d{3,4}\.webp$).+\.webp$/,
    widths: [360, 720],
    recompress: null,
  },
  {
    dir: path.join(PUBLIC, 'images/catalogue'),
    sub: 'images/catalogue',
    match: /^family-(?!.*-\d{3,4}\.webp$).+\.webp$/,
    widths: [480, 760, 1200],
    recompress: null,
  },
];

const manifest = {};

async function encode(buffer, width) {
  return sharp(buffer)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 76, effort: 5 })
    .toBuffer();
}

async function recompressOriginal(file, { width, quality }) {
  const before = fs.statSync(file).size;
  let q = quality;
  let out = null;
  while (q >= 50) {
    out = await sharp(file)
      .resize({ width, withoutEnlargement: true })
      .jpeg({ quality: q, mozjpeg: true })
      .toBuffer();
    if (out.length <= MAX_KB * 1024) break;
    q -= 4;
  }
  // 仍超标时按比例缩小，直到进入 145KB 以内
  let scale = 1;
  while (out && out.length > MAX_KB * 1024 && scale > 0.6) {
    scale -= 0.12;
    out = await sharp(file)
      .resize({ width: Math.round(width * scale), withoutEnlargement: true })
      .jpeg({ quality: 66, mozjpeg: true })
      .toBuffer();
  }
  if (out && out.length < before) fs.writeFileSync(file, out);
  return { before, after: fs.statSync(file).size, quality: q };
}

for (const group of GROUPS) {
  fs.mkdirSync(path.join(PUBLIC, group.sub), { recursive: true });
  for (const name of fs.readdirSync(group.dir).sort()) {
    if (!group.match.test(name)) continue;
    const file = path.join(group.dir, name);
    const meta = await sharp(file).metadata();
    const variants = {};
    for (const width of group.widths) {
      if (width > meta.width) continue;
      const base = path.basename(name, path.extname(name));
      const rel = `/${group.sub}/${base}-${width}.webp`;
      const out = path.join(PUBLIC, rel.slice(1));
      if (!fs.existsSync(out)) fs.writeFileSync(out, await encode(file, width));
      variants[String(width)] = rel;
      const current = fs.statSync(out).size;
      if (current > 120 * 1024) {
        fs.writeFileSync(out, await sharp(file).resize({ width }).webp({ quality: 66, effort: 6 }).toBuffer());
      }
    }
    if (group.recompress) await recompressOriginal(file, group.recompress);

    const key = '/' + path.relative(PUBLIC, file).split(path.sep).join('/');
    manifest[key] = { w: meta.width, h: meta.height, variants };
    const sizes = Object.entries(variants)
      .map(([w, p]) => `${w}w:${(fs.statSync(path.join(PUBLIC, p.slice(1))).size / 1024).toFixed(0)}KB`)
      .join(' ');
    console.log(`${key} ${meta.width}×${meta.height} → ${sizes}`);
  }
}

fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
console.log(`\nmanifest: ${Object.keys(manifest).length} entries → ${path.relative(ROOT, MANIFEST)}`);
