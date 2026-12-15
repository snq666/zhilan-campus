# 维护和复建

本包对应第十三版提交 `0fb21b86fad1c1de88b50fba42a735c372084264` 的已发布模型和页面。第十四版开发结果未混入本包。新增维护材料不改变线上模型与页面。

## 优先需要的四项

1. `src/Block.sculta` 是独立导出的原始场景，直接对应 `models/Block.glb`。不要求从 Campus 反推。`src/model-map.json` 登记全部46个GLB及其54份场景源码中的对应项和SHA256。Block与Campus的实例分组、半周旋转规约及子集不同，不应按顶点数相近认定二者可逐字节互换。
2. `src/route_test.py` 重建当前版 `src/routes.json` 并进行Sculta精确净空/落地查询。`src/history/v12/route_test.py` 是产生 `61027 / 7796 / 500` 的旧版算法，同时保留对应Campus、Prototypes和预期routes。`src/provenance/route_test_v12.py`、`route_test_v13.py` 保留原脚本；可运行版仅拆出数字及Sculta路径依赖，不加载私有图片和整校构造模块。
3. `src/preview-map.json` 给出原有40张预览以及新增2张楼梯预览的文件、场景、预设视角、1180像素尺寸和SHA256。`src/previews/*.png` 为原输出。`src/provenance/webpics.py` 保留原映射逻辑。
4. Gate、Gallery、Dining、Route、Circuit、DiningOpen、StudyOpen、ShopOpen、Annex、North、Tablet等实际 `.sculta` 全部在 `src/`。独立样间来源并未丢失。

## 安装

使用Node.js 18或以上、Python 3。执行 `npm ci`，安装版本锁定的 `three 0.180.0`、`esbuild 0.28.2`、`sculta-3d 0.4.6`。`package-lock.json` 保存完整解析版本和完整性摘要。路线校核只用Python标准库和Sculta。需要另指定Node或Sculta CLI时设置 `SCULTA_NODE`、`SCULTA_CLI`。

## 重导模型

```sh
node src/render-models.mjs Block North Annex Tablet
node src/render-models.mjs Dining Gallery DiningOpen StudyOpen ShopOpen
# 不带名称：重导全部46个模型
npm run geometry
# 按原场景重导并与原GLB的SHA256逐一比较，不覆盖模型
npm run check:rebuild
```

底层 `src/export.mjs` 保留2450行分批严格Sculta求值。`model`模式只导GLB，`audit`只生成实际观察日志；`full`模式另做lint和预设PNG。直接调用时工作目录须是场景所在目录，例如在src下执行 `node export.mjs Block full Block 2048 iso`。模型和预览全部由Sculta生成。

## 路线重跑

从仓库根目录运行：

```sh
node src/prepare-routes.mjs
python src/route_test.py
# 第十二版原统计
node src/prepare-routes.mjs v12
python src/history/v12/route_test.py
```

当前版预期：60753个实体、9404次查询、500段环线、1680处净空、7374点落地，0失败。第十二版预期：61027个实体、7796次查询、500段环线、1310处净空、6306点落地，0失败。`routes.expected.json`是各版原结果。

折线仍由 `ring()`、`garden_points` 等参数指定；它是可重跑的路线生成与几何校核，不是从任意墙体自动寻路。修改几何后先更新对应Campus与Prototypes，再刷新观察日志、重跑校核；失败会返回非零退出码。通过后才打包。不能用旧观察日志验收新墙体。检测范围是脚本明列的通路、身体净空和落地点，不代表穷举全校所有路径。

## 预览和网页

```sh
node src/render-previews.mjs Block North Plan
# 全部42张
npm run previews
# 检查路线errors为空后，组装index.html
npm run build
```

新增预设预览：提供 `.sculta`，在 `preview-map.json` 追加唯一key、source、view、size、output；运行render-previews并在viewer.js选用该key。更新图片后也更新其SHA256。Three.js网页机位来自viewer.js，Sculta预设PNG来自preview-map；二者并非自定义相机逐一同角度截图。自定义相机截图管线尚未包含在本维护包。

`src/pack.cjs`是可移植的现用打包器，读models、previews、routes和拟合相机参数。`src/provenance/pack.cjs`为原版组装脚本。现用打包器采用相同资源顺序、gzip等级、esbuild配置和发布时换行整理；已验证生成的index.html与原发布页面逐字节一致。可设置 `ZHILAN_HTML_OUTPUT` 输出到其他文件做比较。

## 街景道具（树 / 路灯 / 坐凳）

行道树**不在** `Campus.sculta` 里，而是页面侧的独立资产 `models/Trees.glb`（一棵卡片树的网格 + 442 个节点，viewer 端按"同几何同材质"自动并成 2 个 `InstancedMesh`，只占 2 次 draw call）。原因：Sculta 的 CSG 只接受闭合流形实体，叶片卡片会被判 `non-manifold result`，无法进 `Campus.sculta`。

```sh
node tools/gen-trees.mjs             # 从 d0e3589 的 Campus.sculta 抽 442 个树位 → models/Trees.glb
node tools/build-street.mjs --no-trees   # 只补路灯 + 坐凳（备份 build/Campus.sculta.bak）
cd src && node export.mjs Campus model && cd ..
cp src/Campus.glb models/Campus.glb
node src/pack.cjs                    # 重新组装 index.html（资产清单已含 Trees）
```

- 卡片树：`tools/cardtree.mjs` 导出 `buildTree({H,CROWN,CARDS,leafSize,THICK})` 与 `writeGlb()`；几何 = 树干 + 5 根主枝（`bark` 材质，Poly Haven 树皮贴图）+ 420 张叶片薄板（`leaves`，MASK alpha，cutoff .42）+ 冠内 7 颗低模绿团（`crown`，纯色，保证缩到 0.5m/px 时远看仍有体量）。单棵 3486 tri。
- 贴图来源（CC0，Poly Haven）：叶片 `build/samples/alpha/leaves_diff.png`、树皮 `build/samples/island_tree_02/textures/island_tree_02_diff_1k.jpg`，随 GLB 内嵌，页面不额外请求。
- viewer 侧：`read()` 里"带 `material.map` 的网格"走独立分支（保留 uv、克隆材质、`frustumCulled=false`），不带贴图的走原来的按图层烘焙；`Campus` 载入时把 `Trees` 一起 parse 进同一 root，节点名含 `行道树` 即落 `trees` 图层。
- 路灯 60 盏 + 坐凳 16 张仍在 `Campus.sculta`，由 `tools/build-street.mjs` 生成：路灯从 `31 场地/道路与铺装` 读沥青矩形（`m64696c`），沿两条长边每 24m 一盏、落在人行道内（沥青外 0.6m），遇树 1.8m 内跳过；坐凳读人行道矩形（`mcbc0ad`），在内侧 1.5m 处放，按朝向分 4 个变体。
- 组名保持 viewer 图层正则可识别：`32 场地/行道树`→trees，`31 场地/路灯`、`31 场地/坐凳`→land（`/场地|市政/`）。改名会让图层开关失效。
- 近景核对：`node tools/serve.mjs` 后打开 `tools/probe.html?x=-64.1&y=-6&h=1.7&d=26&a=90&fov=56`（`x,y` 为 Sculta 平面坐标，`h` 机位高、`d` 距离、`a` 方位角）；排错用 `node tools/cdp-log.mjs <url> [等待ms] [端口] <截图>`。
- 注意：改了 `Campus` 之后 `npm run check:rebuild` 不再逐字节相等（这是预期的），其余 45 个模型仍应通过；`src/render-previews.mjs` 出的 `Campus.png` 是 Sculta 渲染，**不含** Trees.glb 的树（降级图集里没有新树属正常）。

## 原始筛选规则

`src/provenance/detail.py`保留生成各局部场景的原规则。它是来源记录，不是本维护包的参数化全校构造入口；可直接编辑和导出已提供的Sculta场景。以下匹配发生在组装后的Python部件全路径上，使用 `startswith`：

| 场景 | 原筛选规则 |
| --- | --- |
| Block | `09 西配楼`、`10 东配楼`、`本部/`、`西玻璃廊桥/`、`东玻璃廊桥/`、`北座/`、`07 北座/`、`东回廊/`、`西回廊/`、`转角楼/`、`29 主楼内院/` |
| Annex | Block中的 `09 西配楼`、`10 东配楼`、`北座/`、`07 北座/` |
| North | Block中的 `北座/`、`07 北座/` |
| Tablet | 全校路径包含 `文化长廊/匾额` |

Circuit按三层重新组装并对切开的墙高作处理；Route在它上面添加三层示意线；这两份也提供真实源文件。Gallery、Dining及开顶样间保留各自实际导出源。

## Git历史

公开仓库原已有两个提交，且本地不是浅克隆：

- `af7a879`：第十二版，67视角。
- `0fb21b8`：第十三版，四角内梯，69视角。

本次维护材料作为后续提交加入，保留上述历史。可用 `git fetch --unshallow` 补齐浅克隆（仅在is-shallow-repository为true时）；普通克隆用 `git fetch origin`。建模更早的版本存在于本地分版目录，没有当时的Git提交，不伪造历史。

## 边界

公开包不含原始实拍、私人路径或记忆库。Sculta源可直接重导，但没有把依赖实拍描摹的全套Python建模生成器及图片一起发布。四角数量来自现场说明；具体首跑方向、楼距、题字、门数及尺寸仍有估配。严格闭合和抽检通过不等同于一比一实测验收或全场景无穿插。
## 第一视角 / 上帝视角（v14）

src/viewer.js 不再用 OrbitControls，改成自建控制器：

| 模式 | 进入方式 | 操作 |
| --- | --- | --- |
| 第一视角 walk | 点工具栏「第一视角」或按 V | WASD 前后左右、拖动或 点击画面锁定鼠标 环视、Shift 快走、空格 跳、Esc 解除锁定 |
| 上帝视角 god | 再按 V / 点按钮 | WASD 平移、Q/E 升降、拖动环视、滚轮推进 |

碰撞来自离线烘焙的栅格 src/walk.json（不是运行时 raycast）：

```sh
node tools/bake-walk.mjs     # models/Campus.glb → src/walk.json（约 2 秒，1.8MB）
node src/pack.cjs            # 把 walk.json 注入页面 __walk__
```

- 栅格 0.5m（710×647），每格存若干"地面高度"+若干竖直"墙体区间"（Int16 厘米），所以能在楼下走、不会被吸到屋顶。
- 眼高 1.62m、步高 0.46m、半径 0.36m；地面取"脚下最近的可站立面"，墙体与"脚底+0.32 ~ +1.55m"重叠时才阻挡。
- 改了校园模型（地形/楼梯/加建）**必须重跑 bake-walk**，否则会穿墙或浮空。
- 调试钩子：控制台 __zl（player / stepWalk(1/60) / groundAt / wallAt / setMode），document.body.dataset 里有 camera/mode/pos/calls/frame。

### 南楼楼梯（真的能上下楼）

原来模型里的 `本部/南楼/双跑楼梯` 是**装饰性**几何：梯段是实心盒子，烘焙时它们的侧面/底面会被当成墙，整条梯井堵死（`walk.json` 里该处墙区间是 `[0.01, 22.07]`，人进不去）。现在换成能走的：

```sh
node tools/south-stairs.mjs      # 删掉 56 行旧楼梯，生成 22 件新踏步（group 本部/南楼/双跑楼梯2）
cd src && node export.mjs Campus model && cd ..
cp src/Campus.glb models/Campus.glb
node tools/bake-walk.mjs         # 重烘 walk.json（含楼梯栅格补丁）
node src/pack.cjs
```

- 新楼梯 18 级、级高 0.18m、踏面 0.36m：西跑 y 44.6→47.9 升到 1.75，休息平台，东跑向北升到 3.37（正好二楼面）。坡道在 `tools/bake-walk.mjs` 的 `STAIRS` 数组里**同时写进栅格**，并清空梯井范围（x −22.15..−18.35、z 44.3..49.7）的墙——不这样做，实心梯段的侧面会把通道切断。
- 第一视角下拉里多了「南楼楼梯」一项（`goFloor(7)`），直接站到梯口朝上坡方向。
- 验收：`node tools/stair-climb.mjs <port> -21.0 45.1 180`（固定步进 40 帧×8），实测 y 0.21 → 0.7 → 0.94 → 1.19 → 1.43 → 1.75；`node tools/stair-top.mjs` 从平台往北走，实测到 3.37（二层）后再往前会走出楼板边缘掉下去——那是建筑边界，不是 bug。
- 取景：`node tools/stair-shot.mjs` → `build/stair-1.png`（梯段内）、`build/stair-2.png`（二层出口）。
- 若以后改楼梯位置/级高：改 `tools/south-stairs.mjs` 的 `X0/X1/Y0/RISE/TREAD` 与 `bake-walk.mjs` 的 `STAIRS`，两处必须对齐，然后按上面顺序重生。
- **注意**：`bake-walk.mjs` 里同时保留了另一段"自建楼梯区放行"（x −14.4..−11.8、z −44.6..−37.2），那是主楼内院楼梯的残留规则；主楼那部楼梯已 revert，这段放行目前不影响结果。

### 楼层直达（进教学楼）

第一视角工具栏里多了一个 `<select id="wfloor">`（内院 / 一层…六层），选一层就把人放到**该层走廊**上，朝向走廊纵深。原因：主楼在模型里**没有可走楼梯**（`FourStairs`/`RearStairs` 只是 `models/` 里的独立 GLB，没进 `Campus.sculta`），而 2F 以上的外墙是整片实墙（沿 z=44 剖面全是 `[0.13,25.74]`），室内楼板从 z≥44.5 才开始——硬接楼梯会走到内院上空然后掉下去。

- 实现：`src/viewer.js` 的 `goFloor(n)`。`n=0` 用 `routes.garden_points`；`n=1..6` 在 8 个走廊锚点（`[-24.4,30]/[-24.4,20]/[24.4,30]/[24.4,20]/[0,47]/[0,24]/[-12,44]/[12,44]`）× 4 个方向里，挑"本层有地面、人不被墙挡、沿该方向能连走 ≥8m"的那个，写 `player` 与 `yaw`；都不合格才退回"本层环线上离玩家最近的点"。
- 落地高度取自 `walk.json` 里"与本层基准高度 `routes.height[n-1]` 相差 <0.6m"的那层地面，所以不会掉到下层或吸到屋顶。
- 验收：`node tools/floor-shots.mjs [端口]` —— 起 headless Edge、进第一视角、依次跳 0/1/2/3/6 层、每层向前走 1.5 秒并截图到 `build/floor-N.png`。实测各层都能沿走廊连走 10.8m（7.2 m/s × 1.5s），高度恒定。
- 上层走廊在模型里是**两侧带玻璃/栏杆的连廊**，不是封闭内廊；走到走廊尽头会顶墙，属模型边界，不是碰撞错误。
- 若以后在 `Campus.sculta` 里补了真楼梯：按上面两条命令重烘 + 重打包即可，楼梯不需要额外代码——`bake-walk.mjs` 已把"矮于 0.46m 的竖向面"当踏步立面而不是墙（`risers` 计数）。
