import https from 'node:https';

const get = (u) =>
  new Promise((resolve) => {
    const req = https.request(u, {rejectUnauthorized: false, family: 4, timeout: 15000, headers: {'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}}, (r) => {
      const chunks = [];
      r.on('data', (c) => chunks.push(c));
      r.on('end', () => resolve({status: r.statusCode, type: r.headers['content-type'] || '', body: Buffer.concat(chunks)}));
    });
    req.on('timeout', () => { req.destroy(); resolve({status: 0, type: 'timeout', body: Buffer.alloc(0)}); });
    req.on('error', (e) => resolve({status: -1, type: e.code || 'err', body: Buffer.alloc(0)}));
    req.end();
  });

// 1. poly.pizza 搜索页里是否能抓到模型 id / glb 链接
for (const u of ['https://poly.pizza/search/tree', 'https://poly.pizza/api/search?q=tree', 'https://poly.pizza/m/4wN0xK1nDc']) {
  const r = await get(u);
  const t = r.body.toString('utf8');
  const glbs = [...new Set([...t.matchAll(/https?:\/\/[^"'\\ ]+\.glb/g)].map((m) => m[0]))];
  const next = [...new Set([...t.matchAll(/"id":"([^"]{6,40})"/g)].map((m) => m[1]))].slice(0, 5);
  console.log(`${r.status} ${r.type} ${u} len=${t.length} glb=${glbs.length} ids=${next.join(',')}`);
  if (glbs.length) console.log('  ', glbs.slice(0, 3).join('\n   '));
}