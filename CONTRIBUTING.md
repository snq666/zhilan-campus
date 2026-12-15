# 参与开发

## 环境

- Node.js ≥ 20（开发机为 v24），Python 3.10+（只有 `route_test.py` 需要）
- `npm ci` 安装 `three@0.180.0`、`esbuild@0.28.2`、`sculta-3d@0.4.6`
- **`sculta-3d` 版本必须锁 0.4.6**：0.4.7 改变了布尔运算的浮点顺序，导出的 glb 会与
  `provenance/` 里的 sha256 不一致（`npm run check:rebuild` 会报 MISMATCH）
- Windows 上若 `git clone` 报 `schannel: AcquireCredentialsHandle failed`，
  加 `-c http.sslBackend=openssl`

## 常用命令

```bash
npm ci
npm run build        # src/pack.cjs → index.html（确定性，逐字节可复现）
npm run serve        # 127.0.0.1:8765
npm run check:rebuild# 46 个模型与 provenance 的 sha256 对照
npm run geometry     # 全部 .sculta → models/*.glb
npm run previews     # → src/previews/*.png
npm run routes       # routes.json（需要 python）
```

单模型重导（比全量快得多）：

```bash
cd src && node export.mjs Campus model     # 只出 glb
cd src && node export.mjs Block full Block 1180 iso   # glb + 预览图 + lint
cp src/Campus.glb models/Campus.glb
node src/pack.cjs
```

## 改动的三条铁律

1. **改了模型就重烘碰撞**：`node tools/bake-walk.mjs`，否则第一视角会穿墙或走不上新台阶。
2. **改了 `Campus.glb` 记得同步到 `models/`**（`export.mjs` 只写 `src/Campus.glb`，后者被 git 忽略）。
3. **提交前 `npm run build` 并确认 `git diff --exit-code index.html`**：
   产物与源码必须同步，否则别人 clone 下来看到的页面和源码对不上。

## 加一个视角

1. 在 `src/viewer.js` 的 `views` 数组末尾追加
   `['名称',[…相机 three 坐标…],[…目标点…],fov,'说明','预览图键','模型键'?]`；
2. 预览图键必须已存在于 `src/previews/`（否则降级图 404，页面仍能跑）；
3. 想要 `#hash` 直达，在 `src/viewer.js` 末尾的路由表里加一条；
4. `npm run build` → `node tools/view-shot.mjs <序号>` 看效果。

相机坐标是 **three 坐标**（Y-up）：`x = sculta.x`、`y = sculta.z`、`z = -sculta.y`。

## 改模型 / 加构件

- 几何写在 `src/*.sculta`，语法速查见 `node_modules/sculta-3d/llms.txt`；
- 每个构件必须落在有意义的 group 里（中文路径），因为 `viewer.js` 的图层开关靠 group 正则匹配：
  `/行道树|花池/`→树层、`/场地|市政/`→场地层、`/玻璃廊桥|回廊/`→连廊层，其余按建筑名归组；
- 大批重复构件用 `inst(几何, at=[...], group=…)`，一次性构件用 `pNNN = … | group(…)`；
- 单次 `eval` 有行数上限，`src/export.mjs` 已按 2450 行分块，别自己写一次性大 eval。

## 已知的坑（都踩过）

| 现象 | 原因 / 解法 |
| --- | --- |
| `line 1237: unexpected character '行'` | Sculta DSL **不支持 `//` 注释**，注释会在整批 eval 时中断 |
| `cone(): missing argument 'h' (pos 2)` | `cone()` 是圆台，签名 `cone(r底, r顶, 高, segs=)`，必须三个位置参数 |
| `add(): takes at most 1 positional argument` | `add()` 是后缀算子：`base \| add(b, at=[...])`，不是多参数函数 |
| `load(): filesystem import disabled in sandboxed mode` | 沙箱里要先 `s.insertAsset('assets/x.glb', bytes)`；即便如此，非闭合网格仍会被 CSG 拒绝 |
| `non-manifold result (NMV=…)` | CSG 只收闭合流形，薄板/卡片式植被进不了 `.sculta`（卡片树因此走页面侧 GLB） |
| 导出后页面没变 | 忘了 `cp src/<X>.glb models/` 或忘了 `node src/pack.cjs` |
| 中文字符串变成 `妤兼鏍…` | 用 PowerShell `Set-Content` 写脚本会转 GBK。**脚本一律用编辑器/写作工具改** |
| `walk.json` 解码报错或数值错位 | 必须拷贝一次：`Int16Array.from(new Int16Array(buf.buffer, buf.byteOffset, n))` |
| 楼梯全是墙、走不上去 | `bake-walk.mjs` 里踏步立面判定（`0 < 高差 < 0.46 && 底 < 1.4`）与 `STAIRS` 补丁是否覆盖 |
| headless 里「走不动」 | rAF 被节流到 1–2 fps，改用 `__zl.stepWalk(1/60)` 固定步进 |

## 提交约定

- 一个改动一个提交，提交信息写「改了什么 + 为什么」，中文即可；
- 不要提交 `build/`、`node_modules/`、`src/Campus.glb`（`.gitignore` 已覆盖）；
- 大改（改 `viewer.js` 渲染路径、改 `walk.json` 结构）请在 `MAINTENANCE.md` 里补一段说明。