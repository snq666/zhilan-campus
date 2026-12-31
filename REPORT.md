# 芷兰校园项目：移动端性能与稳定性专项优化报告

> 当前主线状态（2026-12-31）：移动端优化分支已通过 PR #1 合并到 `main`（merge commit `edab1d6` / `edab1d60d17b354a24417a258c0b85ce78ae881e`），并已由仓库所有者部署到 `https://zhilan.bond/`；远程功能分支已删除。当前工程基线升级分支：`feat/engineering-foundation`（基于 `main` `edab1d6`）。
> 历史修改前 `main` commit：`81d5aa4`（`芷兰教学楼 · 第一人称校园漫游`）；移动端分支最终功能 commit：`b9f12e1`，经 PR #1 合并。
> 构建：Node.js 24+，`node tools/build.cjs`。真实 iPhone 17 Pro Max / iOS 27.2.1（Safari、Edge）与桌面端已由用户完成人工验收并反馈整体通过（2026-12-31）；本报告中的 FPS/加载耗时/无头浏览器数据仍为桌面 Chromium/Edge 设备模拟，不是手机实测性能指标。墙面闪烁、10 分钟长稳、多指复杂手势等细分项目未逐项提供记录。

## A. 版本信息

- 历史同步前远程 `origin/main`：`81d5aa4`（实际远程状态，不是旧 ZIP 中的实现）。
- 当前工程分支：`feat/engineering-foundation`（基于 `main` `edab1d6`）；历史移动端工作分支 `feat/mobile-performance-stability`（功能提交 `b9f12e1`）已合并到 `main`（PR #1 / merge `edab1d6`），按维护者要求删除远程分支，本地保留历史分支。
- 合并来源（历史）：`feat/stability-mobile-load`（使用 `--allow-unrelated-histories` 合并并手工解决冲突）。
- 线上状态：`https://zhilan.bond/` 已由仓库所有者部署并确认手机/电脑验收通过；本地 API 与 Cloudflare Worker 的路由/接口保持一致，重复逻辑作为后续重构事项记录（见第 18 节）。
- 本地服务：默认监听 `127.0.0.1:3000`；需要局域网测试时显式加 `--host 0.0.0.0`。

## B. 修改清单

| 文件 | 修改内容 | 目的 / 桌面影响 |
|---|---|---|
| `src/core.js` | 画质档位扩展为 `自动/低/中/高`（`?q=`、`localStorage.ZL.quality`、设备解析）；`QS` 渲染像素比/阴影/photo48 分辨率/循环次数/MSAA；Renderer `antialias` 三档统一为 `false`（高档 MSAA 通过 RenderTarget `samples:4` 实现）；保留上游 `phone98/rotated99/viewDelta99` 旋转与 `MOBILE_TILE` shader、`polygonOffset`；Context Lost/Restored 提示与恢复；新增 `auto` 模式下的保守动态 DPR 控制 `dynQ`（2.5s 窗口、冷却与迟滞、只调渲染像素比、不重建场景；只统计连续活跃渲染帧，空闲/失焦/后台清空采样并重置基准；渲染像素比下限 `0.75`） | 降低手机像素/阴影/光照后处理成本，保持桌面可用；不改变几何与校园布局。JS 行为增加少量质量选择逻辑 |
| `src/render.js` | 保留上游 `flyOrigin97`/`switchFly97` 飞行、`stick98` 触摸摇杆、按键绑定；接入渐进式初始化与 photo48 基础/增强流程；每帧在有渲染时调用 `dynQ.tick`；保留性能监视器 begin/end 钩子（监视器默认关闭时钩子为空操作） | 保证基础场景可尽早进入；避免空闲帧误判自动降质；桌面渲染路径不变 |
| `src/navigation.js` | 基础构建拆成 `plan/standard/yardBase/crown/ceilings/flush/tracks/autumn/index`；延迟细节任务（教室家具/庭院/植被/办公室等）按帧预算执行；photo48 base/enhance 渐进；移除旧 `freeFly` 接口，适配上游 `switchFly97`；`pendingDetailTasks` 每次重建前清空；飞行中暂停后台细节任务 | 减少首屏长任务和重复构建；不重写导航，保留上游飞行接口；退出保留终点附近的安全落点，找不到落点时不强行退出 |
| `src/landscape.js` | 庭院 `yardBase/yardGarden/yardTrees` 分段；`first.rear`/garden 元数据提前；植被叶片批次、低/中档松针/岩石细分/几何段数简化；保留 `flush` 空间分区 | 降低植被/远景 GPU 与首建成本，避免 `groundOK` 读未定义 `first.rear` 崩溃 |
| `src/building.js` | 教室家具集合分段 `roomSets`；低档 `focusRooms` 仅玩家所在教室显示完整家具（`!flyOrigin97`）；`focusOffices` 保护 `r.group`；桌面仍完整显示；家具挤出/曲面分段按档位降低（修复过低导致孔洞变菱形） | 减少低档 Draw Calls/Triangles，同时避免飞行时错误裁剪；桌面视觉默认不变 |
| `src/grounds.js` / `src/stairs.js` / `src/terrace.js` | 首层/走廊/侧厅拆为延迟任务；楼梯几何段数按档位；保留上游改动 | 分摊首屏构建，降低几何复杂度 |
| `src/page.html` / `src/style.css` | 加载遮罩阶段文案、45s 超时、重试/基础兼容模式按钮、增强状态徽标、Context Lost 提示；保留画质按钮和上游 `fly97/rise97/sink97` 触控按钮/旋转布局 CSS | 失败可交互，避免“永远加载”无反馈；手机横屏/安全区域沿用上游实现 |
| `src/perf.js`（新增） | 独立 PerfMonitor（默认关闭，点击「性能」才启用）：RAF FPS/RAF 帧耗时/RAF P50/P95/1% Low、实际渲染帧/秒、`renderer.render` 调用/秒、CPU Step、CPU Render、GPU Time（异步 timer query、仅实际渲染帧、disjoint）、Draw Calls/Triangles、画质/DPR、5s+20s Benchmark、JSON 导出；**初始化时不包装 renderer.render、不初始化 GPU query、不改 `renderer.info.autoReset`；关闭时停止采样、释放 GPU Query 并恢复原 renderer 状态**；开启后才设置 `autoReset=false` 并每帧手动 reset | 让优化效果可验证；不强制每帧渲染、不创建第二个 RAF、不用 gl.finish/readPixels；开关幂等，不重复包装/初始化 |
| `server/local.mjs` | 默认只监听 `127.0.0.1`，显式 `--host 0.0.0.0` 才开放 LAN；Host/Origin/请求体/路径穿越校验；启动打印本机/LAN 地址与提示 | 避免误暴露管理接口；显式开放 LAN 的行为与说明一致 |
| `tools/build.cjs` | 构建顺序加入 `perf`，脚本阶段标记 `__zlMark`，`--check` 校验生成文件一致 | 保持原构建架构，能检测 index.html 过期 |
| `tests/lan.test.mjs`（新增） | 默认主机/参数解析、Host 白名单、静态/404/路径穿越拒绝、同源 API | 服务端安全自动化测试 |
| `tests/runtime.test.mjs`（新增/适配） | Chromium/Edge 无头测试：通过 `EDGE_PATH`/`CHROME_PATH`/`BROWSER_PATH` 或平台常见路径查找浏览器，失败时保留 stderr 与控制台错误；低档加载与画质参数（含 `antialias:false` 与上下文属性）、上游 `switchFly97/stepBody` 飞行与退出安全落地（保留终点附近位置、验证支撑面与碰撞、失败保持飞行状态）、性能监视器默认关闭/开启采样/关闭恢复/多次开关不重复包装/GPU query 释放、`calcStats` 口径、错误/重试/增强失败 UI；`auto` 模式 `__zlDynQ` 空闲重置、实际渲染采样、失焦重置与最小比例 0.75；移动 UA 竖屏模拟 `phone98/rotated99/viewDelta99` 旋转逻辑 | 验证合并后两套改动没有互相破坏 |
| `README.md` / `REPORT.md` | 更新画质/自动调节、飞行退出安全落地、加载/监视器/服务端说明与本报告 | 使用与验证文档与实现一致 |
| `index.html` | 由 `tools/build.cjs` 重新生成 | 生成物与源码一致 |

## C. 测试结果

| 测试 | 状态 | 说明 |
|---|---|---|
| `node tools/build.cjs` | 通过 | 生成 index.html；最近一次构建成功（见构建输出） |
| `node tools/build.cjs --check` | 通过 | 源码与 index.html 一致 |
| `npm test` | 通过 | 12 个测试 pass（构检 + community + LAN + quality + worker）；2026-12-31 本机 Node v24.19.0（当前工程基线新增质量/Worker 契约测试） |
| `npm run test:all` | 通过 | 13 个测试 pass（含浏览器运行时测试）；运行环境 Node v24.19.0、本机 Edge headless |
| 运行时测试内：低档加载/画质/阴影/DPR | 通过 | 390×844 DPR3 模拟，画质 low 解析正确 |
| 运行时测试内：飞行切换/移动/上升/退出安全落地 | 通过 | 使用上游 `switchFly97/stepBody` 接口，退出后保留终点附近坐标，验证合法支撑面与无碰撞 |
| 运行时测试内：iOS 页面缩放策略 | 通过（Chromium 模拟） | viewport 含 `minimum-scale=1/maximum-scale=1/user-scalable=no`；`gesturestart/gesturechange/gestureend/dblclick` 在 3D 页面被 `preventDefault`，输入框不拦截；html/body/view `touch-action:none`、`overscroll-behavior:none`；真实 iOS Safari 手势仍需真机验证 |
| 运行时测试内：飞行退出失败保持状态（实际移动） | 通过（Chromium 模拟） | `yardView → switchFly97 → KeyW 1000 步离开安全区 → switchFly97`：位置/视角/`flyOrigin97`/`aria-pressed`/`flying97` 全保持，提示包含“安全落点”；再通过 `KeyS` 实际飞回起点附近后退出成功，落点距离当前飞行位置 ≤ `LANDING_MAX_DIST=6.5`；没有通过测试直接改 x/y/z 模拟移动 |
| 运行时测试内：诊断面板防选择 | 通过（Chromium 模拟） | `#zlDiagPanel`、`pre`、按钮计算样式 `user-select/ -webkit-user-select: none`；`contextmenu`/`selectstart` 在面板内被阻止；`input/textarea` 仍为 `user-select:text` 且 contextmenu 不被阻止；复制/导出 API 仍存在 |
| 运行时测试内：性能统计 | 通过 | 默认 `autoReset===true`、监视器关闭时不包装；开启后 `autoReset===false` 并采样；关闭后恢复；`calcStats` 含 RAF FPS/实际渲染帧/调用数口径；空闲帧不启动 GPU Query |
| 运行时测试内：错误 UI/重试/增强失败/context 逻辑 | 通过 | 失败可显示重试与兼容按钮并恢复；增强失败只提示不阻塞 |
| 运行时测试内：auto 模式动态调节 | 通过 | `__zlDynQ.active===true`，空闲/失焦重置采样，实际渲染帧采样计数 +1，最低比例 `0.75` 且 renderer 像素比不低于下限 |
| 运行时测试内：移动 UA 旋转逻辑 | 通过 | 竖屏 390×844 下 `phone98/rotated99` 为真，画布逻辑尺寸 844×390，视角增量随旋转映射 |
| 真实手机测试（人工整体验收） | 用户反馈通过（2026-12-31） | 用户确认 iPhone 17 Pro Max / iOS 27.2.1（Safari、Edge）与桌面端验收通过、线上部署可用；未提供分项耗时/FPS 数据，不属于自动化记录 |
| 真实手机墙面闪烁验证 | 用户未反馈明显问题；细分未记录 | 用户整体反馈通过；仍需按 E 节路线单独记录设备/驱动/具体画面 |
| 完整 10 分钟长稳 / 多指复杂手势 | 未提供细分记录 | 用户确认整体体验通过；如需量化，仍需按 E 节路线补测 |

## D. 性能优化

### 渲染与几何优化

- 渲染器初始化按档位：低/中/高档 Canvas `antialias` 均为 `false`（低/中无 MSAA，高档 MSAA 仅在 photo48 的 RenderTarget 设为 `samples:4`）、`pixelRatio`/最大宽度、阴影贴图、photo48 分辨率/图集、Shader 循环次数独立配置（`auto` 按设备解析后再动态调 DPR）。
- 延迟构建：首屏基础场景（建筑/地面/基础碰撞/相机/首批渲染）先进入；教室家具集合、庭院装饰、植被、办公室、photo48 增强拆分到后台帧预算任务，飞行时暂停细节任务；paint 后标脏而不是重置位置。
- 植被与实例：保留 `flush()` 空间分区（按最长轴递归拆分大静态批次，利于视锥裁剪/阴影/镜面），低/中档降低秋树叶片批次容量（32000/48000/87500）、松针树冠 lobes、岩石细分、几何段数；低档教室家具只在玩家进入对应教室时显示完整集合（代理模型仍保留），避免整栋建筑家具批次常驻绘制。没有用“减少 Draw Calls 数”作为性能结论，仍同时检查 Draw Calls 与 Triangles。
- 墙面闪烁：保留上游 `MOBILE_TILE` shader 分支（近距离保持清晰，远距离按屏幕导数加宽灰缝/减弱条纹）与 `polygonOffset` 层级；本机无法复现手机驱动上的闪烁，需真机按报告测试路线确认。
- 手机旋转与飞行触控：保留上游 `phone98/rotated99/viewDelta99`、`stick98`（按 pointerId 跟踪摇杆）、`fly97/rise97/sink97`（Pointer Capture、多指独立）；运行时测试验证移动 UA 竖屏旋转的状态与坐标系映射。

### 动态画质（auto）

- 默认选择改为 `auto`（也可显式 `?q=auto|low|medium|high` 或画质按钮循环切换，手动档不启用动态调整）。`auto` 先按触屏/设备信息解析初始档位（桌面高、触屏按内存/核心选中/低），随后 `dynQ` 只在**实际发生渲染**的帧收集间隔，2.5 秒窗口统计；平均帧间隔持续大于 23ms 时以 0.1 步降低渲染像素比（最低 0.75 倍），持续低于 17.5ms 时以 0.05 步回升（最高 1.0），降档冷却 7s、升档冷却 10s；只修改 renderer pixel ratio，不改变场景几何/布局；只统计连续活跃渲染帧，未实际渲染的帧不参与统计并会重置基准，页面失焦/进入后台会清空采样窗口，恢复后重新预热。

### 本机数据（非真实手机）

- 本机桌面 headless Edge 1280×800 DPR1，合并后重新采集（5s 预热 + 20s 采样，按 W 移动，RTX 5070 Laptop）：low 平均 194.0fps / 5.15ms / P95 7.7ms / 1% Low 91.9fps / DrawCalls 1003 / Triangles 4,048,022 / GPU 约 2.95ms；medium 184.4fps / 5.42ms / P95 6.9ms / 1% Low 87.9fps / DrawCalls 1023 / Triangles 4,858,670 / GPU 约 3.92ms；high 177.9fps / 5.62ms / P95 7.4ms / 1% Low 89.8fps / DrawCalls 1048 / Triangles 5,760,622 / GPU 约 4.41ms；三档 JSON 导出成功、无异常。本机有 RTX 5070，不能代表手机性能。
- 前期 390×844 DPR3 无头诊断（旧分支同环境）：low 未节流 ready 约 2.3–2.6s（合并前诊断），CPU 8x 节流约 10–12s；旧实现基线 CPU 8x 约 74.9s 才可进入（单次 73s 长任务）。合并后运行时测试通过，但未在真机复测。
- 静态质量提示：`win.__zlDynQ` 暴露 active/scale/dpr；`perfMonitor.getReport()` 可导出包含 device/quality/DPR/CPU/GPU/DrawCalls/Triangles/benchmark samples 的 JSON。

## E. 手机实测清单

建议路线（手机连同一 Wi-Fi，电脑启动 `node server/local.mjs --host 0.0.0.0 --port 3000`，访问 `http://<电脑LAN IP>:3000/?q=auto`）：

1. 校园入口：首屏是否在合理时间出现；观察加载阶段文案，记录从打开到可控制的时间。
2. 主路 → 教学楼：普通行走/触屏摇杆/视角拖动；确认进入室内、门/楼梯不卡住。
3. 贴近墙面观察：靠近外墙瓷砖、走廊墙面，停留 5–10 秒缓慢转头/移动，观察是否闪烁（Moire/Z-fighting/阴影伪影）；同时记下设备型号、浏览器版本、画质档位、是否开启抗锯齿/阴影。
4. 绕楼：沿建筑四周走动，看墙面纹理、窗户反射、植物 LOD 是否突然消失/跳变。
5. 飞行俯瞰：点右上角飞行图标（或键盘 B）；按住手机上升/下降/加速按钮 + 左摇杆 + 右拖动视角，确认多指不冲突；穿越楼板/墙面；退出飞行确认停在飞行终点附近安全落点并保持视角；找不到安全落点时应提示并保持飞行。
6. 连续运行 10 分钟：室内外切换、飞行/落地、切后台/回来、旋转横竖屏，观察卡顿、黑屏、WebGL Context Lost、FPS 面板（点「性能」打开），并可在入口/庭院/教室/植被分别跑「开始基准测试」后导出 JSON。
7. 记录项目：手机型号/OS/浏览器、WebGL 版本/GPU、是否发生闪烁或崩溃、首屏可控制时间、最大卡顿、运行 10 分钟后帧率、Context Lost 次数、导出 JSON 文件。

## F. GitHub 交付

- 历史移动端分支已通过 PR #1 合并到 `main`（merge commit `edab1d6`），并已部署到 `https://zhilan.bond/`，远程功能分支已删除；本地保留 `feat/mobile-performance-stability` 历史分支 `b9f12e1`。
- 本轮工程基线改动在独立分支 `feat/engineering-foundation`；不会直接修改 `main`、不会触发生产部署（详见第 18 节）。

## 本轮交互与安全落点修复（基于 `a436e10`）

- 飞行退出不再恢复起飞点，也不在搜索失败时使用未验证的固定坐标：`landing97()` 对候选用 `groundOK` / `support` / `blocked68` / `hallBlocked` / `wcHit` / `swingHit` / `trackHit` 再次校验；找不到安全落点时保留 `flyOrigin97`、当前坐标与飞行 UI，并提示移动到开阔区域。
- `switchFly97()` 成功退出时保留终点附近安全落点与视角，清理 `dy/v/jumpsUsed/flight` 并恢复普通移动；失败不清理飞行状态。
- 摇杆与长按控制：按 `pointerId` 管理，`window` 级 `pointermove/pointerup/pointercancel` 收尾，触摸不因过早 `lostpointercapture` 丢状态；`rise97/sink97` 按住状态独立清理；`stop()` 同步复位摇杆；游戏控件局部禁用 iOS 长按 callout/selection/contextmenu，输入控件不受影响。
- 验证：`node tools/build.cjs --check`（`Campus build OK 4016189`）、`npm test`（4/4 pass）、`npm run test:runtime`（1/1 pass，约 7.7s）、`npm run test:all`（5/5 pass，约 10.8s）；所有浏览器数据为 Chromium/Edge headless 390×844 DPR3 模拟，**未做真实 iPhone 真机验证**。新增测试覆盖：正常/1/3/5 层安全落地与支撑面/碰撞校验、地图外找不到落点时保持飞行状态和坐标、移回安全区域后可退出。
- 最新代码提交：`2eaa1c5`（`fix: reject unsafe flight landings and cover landing regressions`，已推送到 `origin/feat/mobile-performance-stability`；本报告文档提交紧随其后；不修改 `main`、不合并、不创建 PR、不部署）。

## 1. 加载流程图

```
index.html（内联 bootstrap + 生成脚本）
  ├─ 加载遮罩/阶段提示（__zlBoot/__zlMark）与 45s 超时
  ├─ WebGL/Renderer 能力检测 → 失败显示重试 + 基础兼容模式
  ├─ core.js：Renderer（档位 antialias/DPR/阴影/纹理各向异性）、auto/low/medium/high、phone98/rotated99、Context Lost 监听
  ├─ building → stairs → terrace → grounds → landscape：基础场景与低/中档 LOD（植被/岩石/几何段数）
  ├─ navigation.js：基础世界构建（plan/standard/yardBase/crown/ceilings/轨道/秋树），firstFit 延迟任务入队，photo48 prepareBase，first.rear 元数据预置
  ├─ render.js：首次 render → __zlMark('first-render') → __zlBoot.ready() → 遮罩消失，可漫游（A）
  ├─ 后台细节：每帧 6ms 预算逐项执行教室家具/庭院/办公室/植被细节 → flush + 标脏（B）
  ├─ photo48 渐进增强：基础后处理/分批烘焙采样 → enhanced 徽标（C；失败只提示不阻塞）
  └─ auto 模式：有渲染帧的 2.5s 帧间隔窗口 → dynQ 调 DPR，带冷却/迟滞
```

## 2. 问题根因

- 旧实现把 photo48 多张正交可见性烘焙、阴影、家具/植被实例化与首次渲染同步压在初始化链中，手机 CPU/GPU 主线程长时间阻塞，加载页看起来“卡死”；旧版没有阶段反馈、失败提示与可控降级。
- 后台重建/细节任务未分段或未清理会产生首屏长任务和重复任务；低档家具仍被绘制、静态批次分布整栋校园导致大量无用 Draw Calls/Triangles。
- 修复采用渐进式加载、低/中档几何与 LOD、空间批次分区、可选项延迟、错误/兼容/重试 UI、性能监视与动态 DPR；真实手机的纹理闪烁涉及手机 GPU/驱动，仍需真机复现确认。

## 3. 初始化阶段耗时

（以下为旧分支同环境无头 Edge/RTX 5070 的 390×844 DPR3 诊断，合并后编译与运行时测试通过，未在真机复测。）

| 场景 | 数据 |
|---|---|
| 旧版 low（CPU 8x 节流） | 约 74.9s 才可进入，单次长任务约 73.2s |
| 渐进 low（未节流） | ready 约 2.3–2.6s；enhanced 后台约 9.6s，不阻塞进入 |
| 渐进 low（CPU 8x） | wall 约 10–12.4s；最大长任务约 9.8s（基础构建 + 首次渲染仍是主要剩余瓶颈） |
| 阶段顺序 | boot → core → renderer → building → stairs → terrace → grounds → landscape → navigation → render → first-render → enter/perf/community → details-done → enhanced |

## 4. 文件与测试覆盖

- 文件清单见 B 节；新增 `src/perf.js`、`tests/lan.test.mjs`、`tests/runtime.test.mjs`。
- 自动化：`npm test`（构建检查 + community + lan + quality + worker）；`npm run test:all`（再加 runtime）；当前 12 + 1 个测试全部通过（含新增飞行落地失败/支撑面断言）。
- 浏览器测试（Edge headless）：低档首次加载/画质/阴影/DPR、飞行切换/移动/上升/退出安全落地、性能统计、错误/重试/增强失败 UI、auto 动态比例、移动 UA 竖屏旋转映射均通过。

## 5. 渐进式加载与 A/B/C

A 阶段只做基础校园、光照、碰撞、输入和首次渲染；B 阶段把 `roomSets/yardGarden/yardTrees/plant76/officeSet` 等细节及 photo48 增强拆成 6ms 预算任务，任务执行前检查 `detailGen`、隐藏/失焦暂停，飞行中暂停，完成/失败不重置玩家位置与视角；C 阶段完成或失败只更新增强徽标并标脏刷新。低档也可在 `startEnhance` 完成时标记 done。

## 6. 移动/桌面画质配置

| 配置 | low | medium | high |
|---|---:|---:|---:|
| 最大渲染像素比/最大宽 | 1 / 1280 | 1.5 / 1920 | 2 / 2880 |
| antialias | false | false | false |
| 阴影贴图 | 1024 | 2048 | 4096 |
| photo48 分辨率/图集 | 256 / 128 | 512 / 256 | 2048 / 1024 |
| MSAA | 0 | 0 | 4 |
| AO/Sky/Room/Bloom | 4/4/8/4 | 8/8/10/10 | 16/16/12/20 |
| 预热帧 | 2 | 3 | 5 |
| 低档专用 | 关闭阴影、低档家具 LOD、简化植被/岩石/段数 | 中档 | 桌面默认完整 |

`auto` 默认：桌面解析高；触屏按内存/核心选中/低；`?q=` 优先于 localStorage；切换画质会刷新页面重建资源（anti-alias 是 Renderer 创建参数，无法原地修改）。

## 7. 飞行与触控验证

- 保留上游 `switchFly97/flyOrigin97` 接口：`B` 切换飞行；退出时保留飞行终点附近位置与视角，通过 `landing97()` 查找安全落点（检查 `support`/`groundOK`/`blocked68`/`hallBlocked`/`wcHit`/`swingHit`/`trackHit`），优先同层/较低层，必要时扩大范围找地面；找不到安全落点时提示「附近没有安全落点，请移动到开阔区域后再退出飞行」，保持 `flyOrigin97` 与当前坐标不变。桌面 W/S/A/D + Space/C + Shift；手机 `fly97`、`rise97`、`sink97` 使用按 pointerId 的按住状态，摇杆用 pointerId 管理与 window 级释放，旋转布局用 `rotated99/viewDelta99` 转换触控坐标。
- `tests/runtime.test.mjs` 通过（Chromium/Edge headless 390×844 DPR3 模拟）：正常飞行退出后保留终点附近位置、保持 yaw/pitch、验证合法支撑面与无碰撞并清理状态；1/3/5 层落地；故意把飞行位置放到地图外时，退出被拒绝且坐标和 `flyOrigin97` 不变，提示安全落点消息，移回安全区域后仍可正常退出。另覆盖摇杆 pointerId/lostpointercapture/pointercancel/多指/长按上升与 contextmenu/CSS 行为，以及移动 UA 竖屏旋转后的画布逻辑尺寸与视角增量。真实 iPhone Safari/Edge 的多指、长按菜单、旋转、切后台与地址栏伸缩仍需真机验证。

## 8. 性能监视器

- `src/perf.js`：**默认完全不启用**（不初始化 GPU Timer Query、不包装 `renderer.render`、不修改 `renderer.info.autoReset`）；点击「性能」按钮才启动，关闭时停止采样、释放 GPU Query 并恢复原有 `renderer.render`/`renderer.info.autoReset`，多次开关幂等；无额外 RAF、不强制定格渲染、不使用 `gl.finish`/`readPixels`；GPU timer query 异步读取并处理 disjoint，且只覆盖实际发生渲染的帧；CPU Time 与 GPU Time 分离；基准测试仅能在监视器开启后执行；包含 5s 预热 + 20s 基准与 JSON 导出。
- 面板明确区分 **RAF FPS / RAF 帧耗时**、**实际渲染帧/秒**、**`renderer.render` 调用/秒**、CPU Step、CPU Render、GPU Time；运行时测试断言监视器默认状态、开关恢复、重复开启不重复包装/初始化、空闲帧不启动 GPU Query、`calcStats` 口径、`window.__zlDynQ` 空闲/失焦重置与最小比例 0.75。

## 9. 服务端安全

- `server/local.mjs` 默认仅 `127.0.0.1`；显式 `--host 0.0.0.0` 才 LAN；支持 `--port`；启动打印本机/LAN 地址和提示；Host/Origin/静态路径/请求体/路径穿越边界校验；`tests/lan.test.mjs`、`community.test.mjs` 通过。当前运行中的旧进程仍为显式 LAN 启动，仅供测试，不作为公网服务。

## 10. 自动化测试结果

- `node tools/build.cjs --check`：通过（生成物与源码一致）。
- `node --test tests/community.test.mjs tests/lan.test.mjs tests/runtime.test.mjs`：5 个测试全通过（本轮审查修正后再次执行）；运行时测试约 8s（`EDGE_PATH`/`CHROME_PATH`/`BROWSER_PATH` 可指定浏览器；找不到/启动失败会打印原因并保留 stderr/控制台错误）。
- `npm run test:all` 提供同一组合运行入口。

## 11. 浏览器测试结果

- 本机 Edge headless + CDP，390×844 DPR3 移动视口/桌面 1280×800；验证首次可进入、错误/重试/兼容/增强失败 UI、画质档位与低档 Canvas antialias=false、飞行状态、性能监视器默认关闭/开启/关闭恢复/重复开关幂等/GPU Query 仅在真实渲染帧启动、空转不采样、`auto` 动态比例空闲/失焦重置与 DPR 下限 0.75、移动 UA 纵向旋转映射；未发现运行时异常。真实移动 GPU 的细分行为未有自动化采集；用户已人工验收整体通过。

## 12. 真实手机测试结果

**人工验收通过（2026-12-31，用户反馈）**：用户确认 iPhone 17 Pro Max / iOS 27.2.1（Safari、Edge）与桌面端整体验收通过并被部署到线上网站；本报告的 FPS/加载耗时仍来自本机 Edge headless 模拟，不代表手机性能，墙面闪烁/多指/Context Lost 等细分项目未单独记录。

## 13. 修复前后性能对比

| 指标 | 修复前（旧实现，CPU 8x low） | 修复后（旧分支同机诊断） |
|---|---:|---:|
| 可进入时间 | 约 74.9s | 约 10–12.4s（8x）；未节流约 2.3–2.6s |
| 最长主线程长任务 | 约 73.2s | 约 9.8s（仍待继续拆分） |
| low 绘制（场景简化/家具门控后） | 2553 calls / 11.5M tris（基线样例） | 726 calls / 3.9M tris（旧分支低档家具门控后样例） |
| 桌面 headless quality `low/medium/high` | 旧分支 169.6 / 148.5 / 152.3 fps | 合并后 194.0 / 184.4 / 177.9 fps（RTX 5070，不代表手机） |

> 数据来自本机无头浏览器；无真实手机 FPS、帧耗时或提升百分比结论。

## 14. 启动和使用说明

```bash
cd zhilan-campus
node tools/build.cjs
node tools/build.cjs --check
npm test                    # 构建检查 + community + lan
npm run test:all            # 加 runtime（需 Edge/Chromium）
node server/local.mjs       # 默认 http://127.0.0.1:3000/
node server/local.mjs --host 0.0.0.0 --port 3000  # 显式开放 LAN
```
手机打开 `http://<电脑LAN IP>:3000/?q=auto`（或 `?q=low` 强制省电）；画质按钮循环 `自动/省电/均衡/高清`；加载失败可点重试或基础兼容模式；性能面板从「性能」按钮打开后点击「开始基准测试」，完成后点导出 JSON。

## 15. 未解决问题与下一步

1. 无真实手机，手机端首次进入耗时/FPS/长稳、真实触摸多指、iOS Safari 安全区与地址栏、墙面纹理闪烁原因（Moire/Z-fighting/阴影/透明）仍需真机按 E 节路线验证并记录设备与驱动信息。
2. 基础 build + first render 在 CPU 8x 下仍有约 9.8s 长任务（未在合并后重新测真机）；可继续把基础建筑/地面/首帧拆成更细的帧任务，但需权衡复杂度和视觉一致性。
3. 动态画质当前仅调渲染像素比；若后续有数据支持，可在 `auto` 下谨慎加入阴影/后处理降级，需避免视觉跳变与重复重建。
4. 植被空间分区/`flush` 与低档 LOD 已保留/加强，但未做所有场景的逐项前后统计；建议在真机用 perf 面板分别在入口/走廊/庭院/植被场景导出 JSON 对比。
5. 历史移动端分支已合并 `main`（PR #1 / `edab1d6`）并部署到 `https://zhilan.bond/`；本轮工程基线工作在 `feat/engineering-foundation`。


## 15. 本轮代码审查修正

本轮针对代码审查意见的定向修正（不引入距离 LOD/PWA/原生封装，不改动 main、不强推）：

1. **性能监视器默认关闭**：模块加载时不再包装 `renderer.render`、不初始化 GPU Query、不修改 `renderer.info.autoReset`；点击「性能」后才开启并保存原 renderer 状态；关闭时停止采样、释放 GPU Query 并恢复原状态；重复开关幂等，不重复包装/初始化；基准测试仅开启后可用。
2. **动态画质采样修正**：`dynQ` 只统计连续活跃的 `renderer.render()` 帧；无实际渲染的帧不计入并重置采样基准；页面失焦、页面可见性变化/进入后台时清空采样窗口，恢复后重新预热；保留 2.5s 窗口、迟滞、7s/10s 冷却与 0.1/0.05 步进；最低渲染比例统一为 `0.75`（代码与 README/报告一致）。
3. **低画质抗锯齿**：`QS.low.aa` 改为 `false`；Canvas `antialias` 在 Renderer 创建时决定且三档均为 `false`；高档 MSAA 保留在 photo48 RenderTarget 的 `samples:4`，不尝试运行时修改 Renderer 初始化参数。
4. **性能命名与口径**：面板明确区分 RAF FPS / RAF 帧耗时、实际渲染帧/秒、`renderer.render` 调用/秒、CPU Step、CPU Render、GPU Time；GPU Timer Query 只覆盖实际渲染帧，空闲帧不启动查询。
5. **测试与可移植性**：`tests/runtime.test.mjs` 支持 `EDGE_PATH` / `CHROME_PATH` / `BROWSER_PATH` 与平台常见路径探测，启动失败输出明确原因，失败时附加浏览器 stderr 与控制台错误；补充默认关闭、开启采样、关闭恢复、重复开关不重复包装、空闲/失焦不误判、DPR 下限与低档 antialias 断言。
6. **本轮验证**：`node tools/build.cjs`、`node tools/build.cjs --check`、`node --test tests/community.test.mjs tests/lan.test.mjs tests/runtime.test.mjs` 全部通过；自动化为 Chromium/Edge headless 模拟，真实 iPhone/桌面整体验收为用户人工反馈通过（2026-12-31），细分真机数据仍未记录。
7. **提交信息**：本轮代码/文档修正提交 `81a73a864c6835b9c13e8bb641ba6c059a87ff17`，父提交 `60eeea707792a4a74490cd9838d7de2d592f119b`；分支 `feat/mobile-performance-stability`。

## 16. Node.js 24+ 环境要求

- `package.json` 的 `engines.node` 为 `>=24`，README 与 REPORT 均要求 Node.js 24+；当前本机测试环境为 `v24.19.0`。
- 为防止旧版 Node 直接抛出 `node:sqlite` 等底层错误，已在 `tools/build.cjs`、`tools/bake.cjs` 启动处加入版本检查；`server/local.mjs` 改为延迟加载 `node:sqlite`，在 Node <24 时先输出明确的中文升级提示并退出（作为模块导入时抛出明确错误）。
- `tests/lan.test.mjs` 增加 `nodeVersionOk` 与最低版本 24 的断言。

## 17. 本轮 iOS 移动端问题修复（2026-12-30）

### 修改内容

| 问题 | 文件 | 修复 | 桌面/回归影响 |
|---|---|---|---|
| 操作时整个页面被 iOS 浏览器缩放 | `src/page.html`、`src/style.css` | viewport 增加 `minimum-scale=1`；bootstrap 监听 `gesturestart/gesturechange/gestureend` 与 `dblclick`，在 3D/UI 区域 `preventDefault`，但 `input/textarea/select/[contenteditable="true"]` 不拦截；html/body/`#view` 加 `touch-action:none`、`overscroll-behavior:none`、text-size-adjust；给控件和面板补 `-webkit-touch-callout:none`，输入框/文本域显式允许文本选择 | 页面对桌面鼠标/键盘操作无影响；双击 canvas 的 pointer lock 回调仍执行（仅阻止浏览器页面缩放默认行为） |
| 飞行退出安全落点搜索过远导致传送 | `src/navigation.js` | 新增 `LANDING_MAX_DIST=6.5`；`landing97()` 只搜索 6.5m 内候选点，移除 20..80m 的固定半径兜底；候选仍经 `landingSafe97/groundOK/support/blocked68/hallBlocked/...` 校验，找不到时返回 `null`；`switchFly97()` 保持原坐标/视角/飞行状态与按钮并提示移动到开阔区域 | 不再自动传送到远处；行走和正常落地逻辑不变 |
| 诊断面板 JSON 长按触发文本选择 | `src/diag.js`、`src/style.css` | 诊断面板、`pre`、按钮显式加 `-webkit-user-select:none;user-select:none;-webkit-touch-callout:none`；面板内阻止 `contextmenu` 与 `selectstart`；输入框/textarea/可编辑区域仍可选择；复制/导出逻辑不变 | 仅影响诊断面板，不影响页面其他地方与表单输入 |

### 验证结果

- `node tools/build.cjs --check`：**通过**（`Campus build OK 4017730`）
- `npm test`：**通过**（4/4：community、LAN、server、Node 版本检查）
- `npm run test:runtime`：**通过**（1/1，Chromium/Edge headless 390×844 DPR3 模拟，约 11s）
- `npm run test:all`：**通过**（5/5，含新增 iOS 缩放/诊断选择/实际移动落点断言）
- `tests/runtime.test.mjs` 保留原有摇杆、多指、pointercancel、长按上升/下降等断言；新增实际飞行移动（KeyW 离场 → 失败保持 → KeyS 回场 → 正常退出）测试，不直接改 x/y/z 模拟移动
- 自动化仍仅执行桌面 Chromium/Edge headless 模拟（`tests/runtime.test.mjs`）；用户已人工验收 iPhone 17 Pro Max / iOS 27.2.1（Safari、Edge）和桌面端整体通过（2026-12-31，用户反馈）。iOS WebKit 的细分手势/长按/两指/摇杆记录与量化数据仍未采集。
- 最新代码提交：`6aa9f67094fdcc09921464a83ed09497a7ed2558`（`fix: iOS 页面缩放、飞行退出落点距离限制与诊断面板文本选择`，提交到 `feat/mobile-performance-stability` 并推送到 `origin/feat/mobile-performance-stability`；本报告文档提交紧随其后，不改 `main`、不合并、不创建 PR、不部署）


## 18. 工程基线升级（feat/engineering-foundation，2026-12-31）

本轮在最新 `main` `edab1d6` 上小步完成工程基线整理，不改变校园场景、API 数据格式或部署方式：

- **画质策略模块化**：新增 `src/quality.js`（由 `tools/build.cjs` 按拼接顺序加载），抽出 `qualityCaps()/resolveQuality(pref, caps)`。桌面 `auto` 仍解析为 `high`；触屏设备只有明确受限（`deviceMemory<=4`、或核心数 `<=2`、或 `deviceMemory<=6 && cores<=4`）才解析为 `low`；缺少 `deviceMemory`/核心数等能力指标（iOS Safari/Edge 常见）时默认 `medium`，不再被误判为 `low`。手动 `?q=low|medium|high`/localStorage 选择保持不变。新增 `tests/quality.test.mjs` 覆盖桌面、手动、未知指标、受限移动设备和高性能移动设备组合。
- **诊断数据**：`src/diag.js` 导出/本地保存的 URL 去除 query/hash，仅保留 origin+pathname；面板明确写明“仅保存在本机浏览器，不上传”和记录范围；新增「清除数据」按钮与 `__zlDiag.clear()`，同时清空事件、`prev` 与 `localStorage ZL.diag.v1` 并取消待保存定时器；关闭/隐藏面板会停止 1 秒刷新定时器；禁用诊断（`?diag=0`/`ZL.diag='0'`）时不写入本地记录。导出报告结构增加 `storage:{localOnly:true,upload:false,key,maxEvents}`；仍然没有任何上传网络请求。运行时测试新增 URL 脱敏、本地范围提示和清除按钮/API 断言。
- **测试与 CI**：`npm test` 现在运行构建检查 + community + LAN + quality + worker 契约测试（12 个测试）；`tests/worker.test.mjs` 覆盖 Worker 静态回退、`/api/notes`、`/api/photos` 状态码/错误契约与访问计数不改变响应。`.github/workflows/campus.yml` 拆出并行 `runtime` job（`browser-actions/setup-chrome@v1` 提供 `CHROME_PATH` 运行 `tests/runtime.test.mjs`），`publish` 需要 `check` 和 `runtime` 同时通过，任一测试失败不会阻止另一重要测试执行；`check` 改跑 `npm test`（含 `build.cjs --check` 构建一致性检查）。
- **本地 API 与 Worker**：核对 `server/api.mjs` 与 `deploy/_worker.js`，留言/相册路由、状态码与响应字段保持一致；当前发布包只包含 `index.html` 与 `deploy/_worker.js`，抽取共享模块需要调整 Pages/Wrangler 部署包结构，属于有风险的构建变更，本轮先不重构，已用 `tests/worker.test.mjs` 固定关键接口契约，后续可作为独立任务评估共享逻辑抽取。
- **验证记录**：`node tools/build.cjs` 生成 `index.html`（4019923 bytes）；`npm test` 12/12 通过；`npm run test:runtime` 1/1 通过（Edge headless 模拟）；`npm run test:all` 13/13 通过（详见本次提交输出）。仍无新的真机/线上环境测试由自动化发起；线上人工验收结论沿用第 C 节。
- **风险/回滚**：低风险；删除 `src/quality.js` 并把 `tools/build.cjs` 的 order 恢复为原列表即可回滚画质策略，诊断与 CI/测试改动可按文件独立回滚。
- **暂缓事项**：本地 API/Worker 业务逻辑共享模块抽取（需改 Cloudflare Pages 部署包与构建/打包流程）；更细粒度的基础构建/首帧拆分；真机 GPU 纹理闪烁细节与 10 分钟量化指标；后续可评估把 `deploy/_worker.js` 改为显式 ESM 模块类型以消除 Node 测试时的 MODULE_TYPELESS 警告，但这会触及部署配置，本轮未改。
