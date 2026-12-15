// 打印指定节点名的世界包围盒，用来确认新加的几何到底落在哪。
import {readFileSync} from 'node:fs';
import {GLTFLoader} from '../node_modules/three/examples/jsm/loaders/GLTFLoader.js';
const glb = readFileSync('models/Campus.glb');
const gltf = await new GLTFLoader().parseAsync(glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength), '');
gltf.scene.updateMatrixWorld(true);
const re = new RegExp(process.argv[2] || '^p90');
let n = 0;
gltf.scene.traverse((m) => {
  if (!m.isMesh || !re.test(m.name)) return;
  const p = m.geometry.attributes.position;
  const v = new (m.position.constructor)();
  let x1 = 1e9, y1 = 1e9, z1 = 1e9, x2 = -1e9, y2 = -1e9, z2 = -1e9;
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i), p.getY(i), p.getZ(i)).applyMatrix4(m.matrixWorld);
    x1 = Math.min(x1, v.x); x2 = Math.max(x2, v.x);
    y1 = Math.min(y1, v.y); y2 = Math.max(y2, v.y);
    z1 = Math.min(z1, v.z); z2 = Math.max(z2, v.z);
  }
  if (n < 6) console.log(`${m.name}  x ${x1.toFixed(2)}..${x2.toFixed(2)}  y ${y1.toFixed(2)}..${y2.toFixed(2)}  z ${z1.toFixed(2)}..${z2.toFixed(2)}`);
  n++;
});
console.log('matched', n);