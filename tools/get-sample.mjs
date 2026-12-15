// 走 Poly Haven 的 files API 下载 glTF 与贴图（gltf 内写的 textures/ 路径实际 404，得按 API 给的 URL 取），
// 并把 gltf 里的 image.uri 改成本地真实文件名。
// 用法：node tools/get-sample.mjs island_tree_02 street_lamp_02 [2k]
import {mkdirSync, writeFileSync, existsSync, readFileSync} from 'node:fs';
import {join, dirname, basename} from 'node:path';

const args = process.argv.slice(2);
const res = args.find((a) => /^(1k|2k|4k|8k)$/.test(a)) || '2k';
const ids = args.filter((a) => !/^(1k|2k|4k|8k)$/.test(a));
const ROOT = 'build/samples';

async function get(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, {headers: {'user-agent': 'Mozilla/5.0'}});
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return Buffer.from(await r.arrayBuffer());
    } catch (e) {
      if (i === tries - 1) throw new Error(`${url}: ${e.message}`);
      await new Promise((r) => setTimeout(r, 700));
    }
  }
}

for (const id of ids) {
  const files = await (await fetch(`https://api.polyhaven.com/files/${id}`)).json();
  const gltfUrl = files.gltf?.[res]?.gltf?.url;
  if (!gltfUrl) { console.log(id, 'no gltf at', res); continue; }
  const base = gltfUrl.slice(0, gltfUrl.lastIndexOf('/'));
  const out = join(ROOT, id);
  mkdirSync(join(out, 'textures'), {recursive: true});

  // 1) 贴图：files API 的顶层键就是贴图，各自带分辨率 URL
  const local = new Map(); // 远端文件名 -> 本地相对路径
  let texBytes = 0;
  for (const [key, byRes] of Object.entries(files)) {
    if (key === 'gltf' || key === 'blend' || key === 'usd' || key === 'fbx') continue;
    const entry = byRes?.[res];
    if (!entry) continue;
    for (const [fmt, meta] of Object.entries(entry)) {
      if (!meta?.url || !/\.(jpg|jpeg)$/i.test(meta.url)) continue;   // 只要 jpg，png/exr 太占地方
      const name = basename(meta.url);
      const dest = join(out, 'textures', name);
      if (!existsSync(dest)) {
        const buf = await get(meta.url);
        writeFileSync(dest, buf);
        texBytes += buf.length;
      }
      local.set(name, 'textures/' + name);
      local.set(name.replace(/\.(jpg|png|webp)$/i, ''), 'textures/' + name);
    }
  }

  // 2) gltf + bin
  const gltfBuf = await get(gltfUrl);
  const gltf = JSON.parse(gltfBuf.toString('utf8'));
  let binBytes = 0;
  for (const b of gltf.buffers || []) {
    if (!b.uri || b.uri.startsWith('data:')) continue;
    const dest = join(out, b.uri);
    mkdirSync(dirname(dest), {recursive: true});
    if (!existsSync(dest)) { const buf = await get(`${base}/${b.uri}`); writeFileSync(dest, buf); binBytes += buf.length; }
  }
  let missing = [];
  for (const im of gltf.images || []) {
    const ref = im.uri || '';
    const name = basename(ref);
    const hit = local.get(name) || local.get(name.replace(/\.(jpg|png|webp)$/i, ''));
    if (hit) im.uri = hit;
    else missing.push(name);
  }
  writeFileSync(join(out, `${id}_${res}.gltf`), JSON.stringify(gltf, null, 1));

  const tris = (gltf.meshes || []).flatMap((m) => m.primitives).reduce((n, p) => {
    const idx = p.indices != null ? gltf.accessors[p.indices].count : gltf.accessors[p.attributes.POSITION].count;
    return n + idx / 3;
  }, 0);
  console.log(`${id.padEnd(18)} tris=${Math.round(tris).toLocaleString('en-US')} bin=${(binBytes / 1048576).toFixed(1)}MB tex=${(texBytes / 1048576).toFixed(1)}MB mats=${(gltf.materials || []).length} imgs=${(gltf.images || []).length}${missing.length ? ' MISSING=' + missing.join(',') : ''}`);
}