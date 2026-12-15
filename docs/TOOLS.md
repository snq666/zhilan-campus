# tools 清单（41 个）

分三类：**生产**（会改动 `src/*.sculta`、`models/`、`src/walk.json` 等产物）、
**验证**（只读、截图、量数据）、**探针**（一次性，下划线开头，可随时删）。

## 一、生产

| 脚本 | 用法 | 作用 |
| --- | --- | --- |
| `bake-walk.mjs` | `node tools/bake-walk.mjs` | `models/Campus.glb` → `src/walk.json`（0.5m 栅格：地面层 + 墙区间 + `STAIRS` 坡道补丁）。必须在仓库根跑，约 2s |
| `build-street.mjs` | `node tools/build-street.mjs [--dry] [--no-trees]` | 生成路侧路灯与坐凳，写回 `src/Campus.sculta`；备份在 `build/Campus.sculta.bak` |
| `south-stairs.mjs` | `node tools/south-stairs.mjs [--src=src/Block.sculta] [--revert]` | 把南楼装饰楼梯替换为可走直跑楼梯（18×0.18m），并补梯井围墙 |
| `cardtree.mjs` | `node tools/cardtree.mjs [H] [CROWN] [CARDS] [leafSize] [thick]` | 单棵卡片树 GLB（也作库被 `gen-trees` 调用：`buildTree()` / `writeGlb()`） |
| `gen-trees.mjs` | `node tools/gen-trees.mjs` | 442 个行道树位 + 内院树位 → `models/Trees.glb`（1 网格，多节点，页面侧实例化） |
| `garden-trees.mjs` | `node tools/garden-trees.mjs [--apply]` | 抽取内院「叠石和树丛」「树池与绿篱」的树位；`--apply` 从源码删掉旧树 |
| `serve.mjs` | `node tools/serve.mjs [root] [port]` | 零依赖静态服务器，默认 `127.0.0.1:8765`（`file://` 打不开时用） |

## 二、验证

| 脚本 | 用法 | 作用 |
| --- | --- | --- |
| `view-shot.mjs` | `node tools/view-shot.mjs <视角号>` | 用 headless Edge 打开页面、跳 `#hash`、截图到 `build/` |
| `floor-shots.mjs` | `node tools/floor-shots.mjs [port]` | 逐层验证「楼层直达」：打印落点坐标 + 截图 |
| `walk-steps.mjs` | `node tools/walk-steps.mjs [port]` | 用 `__zl.stepWalk(1/60)` 确定性步进测 WASD 位移 |
| `walk-shots.mjs` | `node tools/walk-shots.mjs [port]` | 第一视角连拍：起步/前进/转身/上帝视角 |
| `walk-dirs.mjs` | `node tools/walk-dirs.mjs` | 从一点朝 16 个方向各走 240 帧，报终点（找可达范围） |
| `stair-climb.mjs` | `node tools/stair-climb.mjs <port> <x> <z> <yaw>` | 定点上楼测试 |
| `stair-u.mjs` | `node tools/stair-u.mjs` | U 形/直跑楼梯整段上下验收 |
| `stair-shot.mjs` / `stair-top.mjs` | 同上 | 梯段内/平台取景 |
| `cdp-log.mjs` | `node tools/cdp-log.mjs [url] [waitMs] [port] [shot]` | 抓 console/异常 + 截图（`CDP_URL` 环境变量传 URL） |
| `gpuinfo.mjs` | `node tools/gpuinfo.mjs` | 读 `WEBGL_debug_renderer_info`，确认硬件加速 |
| `tristats.mjs` | `node tools/tristats.mjs [glb]` | 三角形/节点/mesh 统计 |
| `perf.mjs` | `node tools/perf.mjs` | draw call / 帧探测。**headless 里 rAF 被节流，量不出 fps**，只用于取 `sr.calls` |
| `list-groups.mjs` | `node tools/list-groups.mjs [file]` | 打印 `.sculta` 里的 group 路径与计数 |
| `parts-bbox.mjs` | `node tools/parts-bbox.mjs "<group>" [file]` | 按 group 抓 `box()` 尺寸并排序 |
| `find-doors.mjs` | `node tools/find-doors.mjs …` | 沿一条线找未阻塞区间（门洞） |
| `map-walls.mjs` | `node tools/map-walls.mjs x1 x2 z1 z2 [step]` | 把墙画成 ASCII 图（建议 step ≤ 0.5） |
| `line-walls.mjs` | `node tools/line-walls.mjs x\|z <fixed> <from> <to>` | 单剖面墙/地面 |
| `floor-plan.mjs` | `node tools/floor-plan.mjs <level> x1 x2 z1 z2 [step]` | 某层可站立平面 |
| `check-points.mjs` | `node tools/check-points.mjs "x,z" …` | 打印某格全部地面层与墙区间 |
| `scan-entries.mjs` | `node tools/scan-entries.mjs [perimeter]` / `path x z yaw dist` | 在 node 里复现 `stepWalk`，报各方向可达距离 |

## 三、探针（一次性，可删）

`_audit.mjs`（缺口审计）、`_bbox.mjs`（GLB 节点包围盒）、`_climb.mjs`（逐步打印上楼梯）、
`_facade.mjs`（立面参数试验）、`_get.mjs`（HTTP 下载）、`_net.mjs` / `_net2.mjs`（素材站可达性）、
`_probe.mjs`（sculta 分块 eval 计时）、`_unitest.mjs`（sculta 语法小实验）。

## 约定

- 所有截图脚本都会自己起 headless Edge（`--headless=new --enable-unsafe-swiftshader --use-angle=swiftshader`），
  输出到 `build/`（已在 `.gitignore` 里）。
- 需要页面的脚本默认连 `127.0.0.1:8765`，先 `node tools/serve.mjs`。
- 页面暴露 `window.__zl`（`player / held / mode / stepWalk / groundAt / wallAt / spawnAt / goFloor`），
  自动化测试都靠它做确定性步进，而不是靠真实按键与 rAF（headless 只有 1–2 fps）。