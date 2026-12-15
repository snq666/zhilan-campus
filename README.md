# 常德芷兰实验学校 · 本部三维漫游

开发仓：[snq666/zhilan-campus](https://github.com/snq666/zhilan-campus) · 在线漫游：[snq666.github.io/zhilan-campus](https://snq666.github.io/zhilan-campus/)

维护材料现已补齐：[复建说明](MAINTENANCE.md)、[Block原场景](src/Block.sculta)、[路线生成与校核](src/route_test.py)、[预览映射](src/preview-map.json)、[模型与源码索引](src/model-map.json)。安装使用 `npm ci`，网页打包使用 `npm run build`。

[打开漫游](https://zht0711.github.io/zhilan-campus/) · [四角楼内梯](https://zht0711.github.io/zhilan-campus/#stairs) · [后部内梯](https://zht0711.github.io/zhilan-campus/#rearstairs) · [文化长廊](https://zht0711.github.io/zhilan-campus/#culture) · [体育馆](https://zht0711.github.io/zhilan-campus/#glass) · [食堂](https://zht0711.github.io/zhilan-campus/#doors)

非官方学习与展示模型，基于照片和航拍估配。部分区域缺少测绘资料，门组数量、宿舍楼位、楼层与题字仍待核实。

页面含69个视角。拖动旋转，滚轮缩放，按H收起控件，按0回到全景。下载index.html可离线浏览。三维不可用时自动切换到图集。

本轮按现场说明补齐主楼内部四角楼梯，并提供开顶与近看机位。四角数量已确认；梯井位置、首跑朝向和尺寸仍按开间估配，公开资料未找到可核实的平面图。原室外两处大楼梯保留。西看台按典礼及军训照片调整两翼彩色座席、中央主席台及分段屋棚，食堂补取餐窗口和号码标牌。

[资料与校准说明](SOURCES.md)。整校60,753件、4,453组原型通过Sculta严格闭合检查。路线抽检1,680处净空、7,374点落地通过；同组等接触未穷举，常规检查仍有674条相交提示。一比一目标尚未完成。

- [整校模型](models/Campus.glb)与[分栋模型](models/)由Sculta导出，尺寸单位为米。
- src/Campus.sculta是完整建模指令。安装支持Pipe和WASM会话接口的sculta-3d后，在src下运行node export.mjs Campus full Campus 2560 iso分批严格检查并导出。
- src/viewer.js与template.html是网页源文件，发布页已内嵌Three.js、模型、预览与视角数据。仓库不包含原始照片。

## 开发

从「只看页面」到「能改这一套」需要的材料都在仓库里：

| 想了解 | 看这里 |
| --- | --- |
| 整条构建链、坐标系、运行时结构、碰撞栅格格式 | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| 41 个开发/诊断脚本的用途与用法 | [docs/TOOLS.md](docs/TOOLS.md) |
| 环境、改动铁律、加视角/改模型的做法、已知的坑 | [CONTRIBUTING.md](CONTRIBUTING.md) |
| 每轮改动的由来与验收方式 | [MAINTENANCE.md](MAINTENANCE.md) |

最短上手路径：

```bash
npm ci
npm run build            # 由现有模型与源码重打包 index.html（确定性，逐字节可复现）
npm run check:rebuild    # 46 个模型与 provenance 的 sha256 对照
npm run serve            # 打开 127.0.0.1:8765
```

第一视角（`V` 切换）的碰撞来自 `src/walk.json`，由 `node tools/bake-walk.mjs`
从 `models/Campus.glb` 烘焙；改了模型就要重烘，否则会穿墙或上不了台阶。
行道树是页面侧的 `models/Trees.glb`（442+ 实例），不在 `Campus.sculta` 内——
Sculta 的 CSG 只接受闭合流形，卡片式叶片会被拒绝，原因见 ARCHITECTURE。
