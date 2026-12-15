# 架构与数据流

这个仓库把「一套纯文本的建模指令」编译成「一个可以离线双击打开的三维网页」。
理解这条链，就理解了全部改动入口。

```
src/*.sculta            建模源码（Sculta DSL，纯文本，Z-up，单位米）
      │  node src/render-models.mjs     （调 sculta-3d 引擎，逐文件 eval）
      ▼
models/*.glb            几何产物（二进制，按 group 分层）
      │
      ├─ node src/render-previews.mjs ──► src/previews/*.png   1180² 固定视角图
      ├─ node tools/bake-walk.mjs ─────► src/walk.json         第一视角碰撞栅格
      ├─ node src/prepare-routes.mjs + python src/route_test.py ─► src/routes.json  漫游折线
      │
      ▼  node src/pack.cjs
index.html              单文件发布产物（内嵌 Three.js + 压缩模型 + 预览图 + 视角表）
```

## 目录职责

| 路径 | 作用 | 改它会影响 |
| --- | --- | --- |
| `src/Campus.sculta` | 整校几何（61k 件）：建筑、场地、路灯、坐凳 | 第一视角碰撞、全景外观 |
| `src/Block.sculta` … | 单个分区/单体（本部+南楼、南门、体育馆…），共 54 份 | 对应视角与 `models/*.glb` |
| `src/viewer.js` | 运行时全部逻辑：加载、渲染、视角、漫游、第一视角控制器 | `index.html` 的 JS |
| `src/template.html` | 页面骨架、CSS、DOM 与占位符 | 页面结构 |
| `src/pack.cjs` | 打包器：gzip 模型、内联预览、替换占位符、注入 MIT 许可 | `index.html` |
| `src/model-map.json` | 46 个模型「源文件 ↔ glb ↔ sha256」对照表 | 复现校验 |
| `src/preview-map.json` | 42 条「预览图 ↔ 源 ↔ 视角 ↔ 尺寸 ↔ sha256」 | `pics` 键集合 |
| `src/routes.json` | 6 条楼层环线 + 内院环线 + 层高（漫游与楼层直达用） | `#walk`、楼层下拉 |
| `src/walk.json` | 第一视角碰撞栅格（gzip+base64 前的 JSON） | 能不能走、能不能上楼 |
| `src/provenance/` | 原始构建脚本留档（`pack.cjs`、`route_test_v13.py`、`webpics.py`…） | 仅参考 |
| `tools/` | 41 个开发/诊断脚本，见 [TOOLS.md](TOOLS.md) | 不影响产物 |
| `models/` | glb 产物（`Campus.glb`、`Trees.glb`、`Block.glb`…） | 打包输入 |
| `index.html` | 发布产物，30MB 左右，`file://` 可直接跑 | 交付物 |

## 两套坐标系（最容易出错的地方）

- **Sculta 是 Z-up**：`box(w,d,h)` 的第三参数是高度，`move(x,y,z)` 的 `z` 是高度，`x/y` 是平面两个轴。
- **Three.js 是 Y-up**，`viewer.js` 与 `walk.json` 都用它：

```
three.x =  sculta.x
three.y =  sculta.z      （高度）
three.z = -sculta.y      （注意负号）
```

写生成器时若把 `sculta.y` 的正负弄错，物体就会落到场地另一侧；勘察 `walk.json` 时若忘记负号，
会得到「哪儿都是空地」的假结论。

## 运行时结构（`src/viewer.js`）

载入时依次做四件事：

1. `walkGrid()`：解 `walk`（gzip→base64→`Int16Array`）。解码必须**拷贝**一次
   （`Int16Array.from(new Int16Array(buf.buffer, buf.byteOffset, n))`），否则字节不对齐会抛错。
2. `read(name)`：`GLTFLoader.parseAsync` → 按「图层 + 几何 + 材质」分桶 → 烘焙成
   `merged` 网格（顶点色写进 `color` 属性），把上千个 part 压成 ~20 个 draw call。
   带贴图的网格（树皮/叶片）单独走 `InstancedMesh` 桶，保留 uv 与 `alphaTest`。
3. `jump(i)`：切换到 `views[i]`（69 条），同时把预览图塞进 `#photo` 作为降级图。
4. `frame()`：常驻 `requestAnimationFrame`，按 `mode` 分派 `stepWalk` / `stepGod` / 轨道漫游。

### 三种相机模式

| 模式 | 进入方式 | 控制器 | 数据来源 |
| --- | --- | --- | --- |
| `tour` | 「▶ 走一圈」 | `pos()` 沿 `routes` 折线插值 | `routes.loop_points/garden_points` |
| `walk` | `V` / 右上按钮 | 自建胶囊控制器：重力 19、眼高 1.62、步高 0.46、抬腿 0.55 | `walk.json` |
| `god` | 再按 `V` | 自由飞行（WASD + Q/E + 滚轮推进） | 无碰撞 |

`#wfloor` 下拉只在 walk 模式出现：把玩家直接放到「内院 / 一层…六层」的走廊锚点上，
因为主楼没有可走楼梯、2F 外墙又是整片实墙（详见 `MAINTENANCE.md`）。

## 碰撞栅格 `walk.json`

```json
{ "res": 0.5, "x0": ..., "z0": ..., "nx": 710, "nz": 647,
  "h": "<gzip+base64: Int16 厘米，每格的地面高度>",
  "off": "<每格的地面区间索引>",
  "w": "<gzip+base64: Int16 厘米，墙的竖向区间 [y0,y1]>",
  "woff": "<每格的墙区间索引>" }
```

烘焙规则（`tools/bake-walk.mjs`）：

- 三角形按法线分流：`|ny| < 0.6` 视为墙，`ny > 0.6` 视为地面；
- 墙按线段外扩 0.28m 落格，区间 `[y0,y1]` 累积后重叠合并；
- 竖立面若 `0 < yTop-yBot < 0.46 && yBot < 1.4` 视为**踏步立面**而非墙（否则楼梯全是墙）；
- `STAIRS` 补丁：梯井内直接写成折返/直坡，并把该区原有地面**清空**，否则六层楼梯在 XZ 上
  重叠会叠成一部通到屋顶的梯子。

运行时判定：`wallAt(x,z,feet)` 只在墙区间与 `[feet+0.32, feet+1.55]`（膝盖到胸口）重叠时算墙。
这就是「0.5m 高的台阶能走上去、齐腰的栏板会挡住」的原因。

## 卡片树为什么不在 `Campus.sculta` 里

树是 700+ 张带 alpha 的薄板，Sculta 的 CSG 只接受闭合流形，导入即报
`non-manifold result (… NMV=2338 …)`，且 `load()` 在沙箱模式下被禁用
（`load(): filesystem import disabled in sandboxed mode`）。

因此树走另一条路：`tools/cardtree.mjs` 生成单个 GLB（1 网格 × 1 棵），
`tools/gen-trees.mjs` 把 442 个树位写成节点，由 `viewer.js` 用 `InstancedMesh` 复制。
要改树形只需改 `tools/cardtree.mjs` 里的参数，然后重跑 `gen-trees` + `pack`。

## 构建与校验

```bash
npm ci
node src/render-models.mjs          # .sculta → models/*.glb（46 个）
node src/render-previews.mjs        # → src/previews/*.png（42 张）
node tools/bake-walk.mjs            # → src/walk.json
node src/prepare-routes.mjs && python src/route_test.py   # → src/routes.json
node src/pack.cjs                   # → index.html（逐字节可复现）
node src/verify-rebuild.mjs         # 与 provenance 里的 sha256 对照
```

`pack.cjs` 是确定性的：同样的输入必然产出同样字节的 `index.html`，
所以 `git diff --exit-code index.html` 就等于「产物与源码同步」。
唯一非确定性来源是 gzip 等级——模型必须用 `level: 7`，改了就与原版不一致。