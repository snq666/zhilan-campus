import {readFileSync} from 'node:fs';

function stats(path) {
  const buf = readFileSync(path);
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
  const acc = json.accessors || [];
  const tris = (json.meshes || []).map((m) => {
    let t = 0;
    for (const pr of m.primitives || []) {
      const c = pr.indices != null ? acc[pr.indices].count : (acc[pr.attributes.POSITION] || {}).count || 0;
      t += c / 3;
    }
    return t;
  });
  let total = 0;
  for (const n of json.nodes || []) if (n.mesh != null) total += tris[n.mesh];
  return {nodes: (json.nodes || []).length, meshes: (json.meshes || []).length, tris: Math.round(total)};
}

for (const f of process.argv.slice(2)) {
  const s = stats(f);
  console.log(f.padEnd(24), 'nodes', String(s.nodes).padStart(6), 'meshes', String(s.meshes).padStart(5), 'tris', s.tris.toLocaleString('en-US'));
}