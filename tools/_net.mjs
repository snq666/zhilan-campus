import https from 'node:https';

const urls = [
  'https://poly.pizza/',
  'https://quaternius.com/',
  'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/Box/glTF-Binary/Box.glb',
  'https://api.polyhaven.com/assets?t=models',
  'https://cdn.polyhaven.com/asset_img/thumbs/',
  'https://kenney.nl/assets',
  'https://opengameart.org/',
  'https://github.com/quaternius/UltimateNaturePack'
];

const head = (u) =>
  new Promise((resolve) => {
    const req = https.request(u, {method: 'HEAD', rejectUnauthorized: false, family: 4, timeout: 8000, headers: {'user-agent': 'Mozilla/5.0'}}, (r) => {
      resolve(`${r.statusCode} ${u}`);
      r.resume();
    });
    req.on('timeout', () => { req.destroy(); resolve(`TIMEOUT ${u}`); });
    req.on('error', (e) => resolve(`ERR(${e.code || e.message}) ${u}`));
    req.end();
  });

for (const u of urls) console.log(await head(u));