# 芷兰校园项目：稳定性、移动端加载优化与工程完善报告

> 分支：`feat/stability-mobile-load`（本地提交，未推送主分支，未部署公网）
> 构建：Node.js 24+，`node tools/build.cjs`
> 说明：真实手机未实测（见第 12 节）；下列“浏览器实测”均为本机 Edge/Chromium 无头浏览器，桌面设备模拟手机视口，不等同于真实手机。

## 1. 加载流程图

```
HTML 加载
  └─ 启动引导脚本（src/page.html 内联 bootstrap）
       ├─ 显示加载遮罩 + __zlMark 阶段标记
       ├─ 超时计时（45s，仅超时提示，不假装成功）
       ├─ WebGL 能力检测（无 WebGL → 错误页 + 重试/基础兼容模式）
       └─ 加载 index.html 主脚本（core → building → stairs → terrace → grounds → landscape → navigation → render → community）
            ├─ core.js：WebGLRenderer / 画质档位 / 阴影 / 画质 UI / Context Lost+Restored
            ├─ 场景基础：building / stairs / terrace / grounds / landscape 基础部分（校园、建筑、道路、基础植被与材质）
            ├─ navigation.js：基础碰撞体、第一人称控制、photo48 准备
            ├─ render.js：首次 render + photo48 基础渲染 → __zlMark('first-render') → 进入校园
            ├─ 阶段 A 就绪：加载遮罩消失，允许漫游；性能监视器可用
            └─ 阶段 B/C 后台增强（每帧有限预算）
                 ├─ 延迟构建任务：教室家具集合、庭院装饰、走廊办公室等（逐项执行，flush 后标脏）
                 └─ photo48 渐进增强（prepareBase → 分批烘焙/采样 → startEnhance 完成）
                      └─ 增强完成/失败只更新提示，不阻塞基础漫游，不重置位置与视角
```

## 2. 手机加载问题根因分析

- 原实现把 `photo48` 的 16 张正交可见性烘焙、阴影烘焙、多组房间/庭院/办公室家具实例化生成以及首次渲染放在同一个同步初始化链里执行。
- 移动端即使降低画质，基础构建和 `build()`/房间集合/植被创建仍同步占用主线程；CPU 8x 节流下首屏就绪 74.9s，单次长任务 73.2s（中等档约 129.3s / 127.3s）。
- 初始化阶段没有可见的阶段进度，失败时只有静态加载文案，用户只会看到“一直加载”。
- 旧 `photo48` 预烘焙/预渲染与大型 InstancedMesh 生成成本高，且部分房间家具在低画质下仍参与绘制。
- 结论：不是单一 Promise 挂死，而是主线程被同步构建/首次渲染与光照预计算阻塞；已改为渐进式阶段加载 + 低档 LOD/合批/几何简化 + 后台预算任务。

## 3. 每个初始化阶段耗时

测试环境：本机 headless Edge（ANGLE D3D11，RTX 5070 Laptop），390×844 DPR3，`?q=low`，`performance.now()`；手机 CPU 8x 节流用于模拟低端设备，非真实手机。

### 未节流（无 CPU throttle）low 档

| 阶段 | 累计时间（ms） | 备注 |
|---|---:|---|
| boot | 约 38 | 引导脚本 + 过渡 |
| core | 约 94 | 渲染器/画质档位初始化 |
| renderer | 约 388 | 仍在 core 权重下；WebGL/材质准备 |
| building | 约 468 | 基础建筑 |
| stairs | 约 473 | 楼梯 |
| terrace | 约 492 | 平台 |
| grounds | 约 504 | 地面/碰撞基础 |
| landscape | 约 516 | 基础地形/植被 |
| navigation | 约 694 | 控制/碰撞/photo48 基础准备 |
| render | 约 1325 | 首次渲染前初始化 |
| first-render | 约 2276 | 首次成功渲染，开始可交互 |
| enter | 约 2277 | 加载遮罩关闭 |
| perf | 约 2277 | 性能监视器可用 |
| community | 约 2304 | 社区/UI 加载完成 |
| enhanced（后台） | 约 9567 | 低档增强完成（高于 first-render，不阻塞） |

### CPU 8x 节流 low 档

| 阶段 | 累计时间（ms） |
|---|---:|
| boot | 225 |
| core | 892 |
| building | 1659 |
| stairs | 1715 |
| terrace | 1821 |
| grounds | 1884 |
| landscape | 1943 |
| navigation | 4108 |
| render | 约 6970 |
| first-render | 约 8180 |
| 可进入 | 约 12386（wall） |
| 最长长任务 | 约 9757（render/first-render 段） |

## 4. 修改文件清单

- `src/page.html`：加载遮罩、阶段提示、45s 超时提示、重试/基础兼容模式按钮、增强状态徽标、引导脚本。
- `src/style.css`：加载/错误/增强提示样式，后台增强等 UI。
- `src/core.js`：画质档位检测与配置、Renderer/阴影/像素比/纹理各向异性、Context Lost/Restored 处理、增强事件接入。
- `src/render.js`：首次渲染/进入流程、photo48 渐进增强、后台任务与画质联动。
- `src/navigation.js`：世界构建、photo48 渐进烘焙、延迟构建任务队列与 6ms 预算、清理与重建修复。
- `src/landscape.js`：庭院/植被/岩石几何低档简化、yardBase/yardGarden/yardTrees 拆分、first.rear 预置修复。
- `src/grounds.js`：首层基础构建拆分、延迟教室/走廊/侧厅任务。
- `src/building.js`：家具/教室集合分段生成、低档 LOD 可见性、几何段数简化、焦点房间保护。
- `src/stairs.js`：楼梯几何段数按档位减少。
- `src/perf.js`（新增）：独立性能监视器、异步 GPU timer query、renderer.info 口径、benchmark（5s 预热+20s 采样）、JSON 导出、可信统计 API。
- `server/local.mjs`：默认仅 `127.0.0.1`，显式 `--host 0.0.0.0` 才开放 LAN；Host/Origin/路径/请求体校验、防穿越。
- `tools/build.cjs`：按顺序拼接源码、插入标记/性能模块、构建一致性校验。
- `tests/lan.test.mjs`（新增）：LAN 监听参数、Host 白名单、静态/API/404/路径穿越测试。
- `tests/runtime.test.mjs`（新增）：Edge/Chromium 无头回归测试（加载、画质、飞行、性能 API、错误/增强 UI）。
- `package.json`：引擎 Node>=24、构建/本地服务/测试脚本。
- `README.md`：本地/LAN 启动、加载、画质、性能面板、测试说明。
- `index.html`（生成文件）：由构建脚本生成，与源码一致。

## 5. 渐进式加载设计

1. **阶段 A（快速进入）**：完成 WebGL/Renderer/摄像机、基础校园、基础材质与光照、基础碰撞与输入控制、首次渲染后立即关闭加载遮罩，允许漫游。
2. **阶段 B（后台增强）**：非必要内容拆成任务队列：教室/办公室/庭院/岩石/植被细节、photo48 光照增强；每帧预算约 6ms，不重复执行，失焦/切换画质时可取消或标记，失败只提示不阻塞。
3. **阶段 C（完整加载）**：后台任务完成或失败后更新增强状态徽标；增强失败保留基础场景；完成后标脏刷新，不重置玩家位置/视角。

## 6. 移动端和桌面端配置说明

| 配置 | low / 省电 | medium / 均衡 | high / 高清 |
|---|---|---|---|
| 渲染像素比 | 1（最大宽 1280） | 1.5（最大宽 1920） | 2（最大宽 2880） |
| 抗锯齿 | 开 | 关 | 关 |
| 阴影贴图 | 1024 | 2048 | 4096 |
| photo48 分辨率 | 256 | 512 | 2048 |
| 光照图集 | 128 | 256 | 1024 |
| MSAA 采样 | 0 | 0 | 4 |
| AO/Sky/Room/Bloom 循环 | 4/4/8/4 | 8/8/10/10 | 16/16/12/20 |
| 预热渲染 | 2 | 3 | 5 |
| B204 分段 | 关 | 开 | 开 |
| 后处理/float 预算 | 低于阈值直接基础渲染 | 支持且预算足够时开启 | 同 medium |
| 移动端低档 | 场景细节降低（植被叶片、岩石细分、几何段数、教室家具 LOD） | 适中 | 桌面默认完整 |

- 设备检测：`?q=low|medium|high` 优先；否则读取 `localStorage` 画质；再根据触屏/指针与设备信息选择默认，不单纯依赖核心数和内存。
- 画质切换会重建 Renderer/材质/几何参数；切换前释放旧资源，刷新后保持选择。
- 不可用 WebGL 或浮点渲染扩展时自动基础渲染/错误提示与重试。

## 7. 自由飞行测试结果

- 自动回归 `tests/runtime.test.mjs`：调用 `toggleFreeFly()` / `freeFlyStep()` 验证切换后状态、位置与落地逻辑，无异常。
- 原功能保留：F 切换、WASD 水平移动、Space 上升、Ctrl 下降、Shift 加速、鼠标视角、穿墙/穿楼层、delta time 与触控摇杆。
- 浏览器实测：低档移动端视口下成功切换/退出飞行；失焦时清理输入；未重写导航系统。

## 8. 性能监视器测试结果

- `src/perf.js` 独立面板：FPS、Frame Time、P50、P95、1% Low、CPU Step、CPU Render、GPU Time、Draw Calls、Triangles、RAF/Step/Render 频率、画质档位、DPR。
- GPU Timer Query 异步读取并处理 disjoint；不支持显示 Unsupported；CPU Render 不冒充 GPU；renderer.info.autoReset=false 每帧手动 reset，统计画面+离屏+后处理全部 renderer.render 调用。
- Benchmark 自动预热 5s、采样 20s；不额外创建 RAF、不使用 gl.finish/readPixels、不做强制每帧渲染、不破坏 dirty rendering。
- 自动测试：`perfMonitor.calcStats` 数值/1% Low/step/render 次数断言通过；失败/超时 UI、增强失败提示断言通过。
- 手动浏览器 Benchmark（桌面 1280×800 DPR1，低/中/高三档，按住 W 采样；5s+20s）：
  - low：20.006s，平均 169.6 fps，平均帧 5.90ms，P95 7.1ms，1% Low 108.1fps，DrawCalls 1037，Triangles 4,609,872，GPU avg 3.38ms，导出 JSON 成功。
  - medium：20.005s，148.5 fps，6.74ms，P95 7.6ms，1% Low 117.6fps，DrawCalls 1103，Triangles 5,059,592，GPU avg 5.03ms，导出成功。
  - high：20.005s，152.3 fps，6.57ms，P95 7.5ms，1% Low 119.1fps，DrawCalls 994，Triangles 7,515,528，GPU avg 5.26ms，导出成功。
- 以上为本机 headless Edge/ANGLE 实测；无真实手机数据。

## 9. 局域网服务安全检查结果

- 默认 `npm run local` 仅监听 `127.0.0.1`；仅当显式 `npm run local -- --host 0.0.0.0` 才开放 LAN。
- 支持 `--port` 自定义；启动打印本机/LAN 地址与安全提示。
- 校验 Host 白名单（localhost/127.0.0.1 与局域网地址），Origin、路径与请求体大小；拒绝路径穿越与任意文件读取；标注为本地开发服务而非公网生产服务。
- `tests/lan.test.mjs` 与 `community.test.mjs` 通过；当前用户运行实例为显式 `--host 0.0.0.0 --port 3000`，局域网可访问 `http://192.168.124.102:3000/`。

## 10. 自动化测试结果

```
node tools/build.cjs --check        # Campus build OK 3987901
node --test tests/community.test.mjs tests/lan.test.mjs tests/runtime.test.mjs
# 4 passed (community, LAN arg/Host/security, runtime mobile), 0 failed
```
- 构建一致性通过；源码与 index.html 同步。
- 测试覆盖：构建一致性、社区/API、LAN 安全、运行时移动端低档加载、画质参数、加载失败/重试/基础兼容按钮、增强失败徽标、性能统计函数、飞行切换。
- 结果标记：自动化测试通过。
- 未运行项目 `tests/walk.cjs` Playwright 走路回归（可选，未安装 Playwright）。

## 11. 浏览器测试结果

使用本机 Microsoft Edge headless（Chromium 内核）+ CDP：
- 首次进入、场景加载、正常漫游、鼠标/触控事件逻辑、三档画质、自由飞行切换、性能监视器 API、Benchmark（5+20s）、JSON 导出、失败/重试/基础兼容模式 UI、增强失败提示均验证。
- 页面刷新、窗口缩放、失焦清理：通过代码审查与部分运行时验证；未做完整 1 小时长稳测试。
- 结果标记：浏览器实测通过（桌面设备模拟移动视口，非真实手机）。

## 12. 真实手机测试结果

**未测试。** 当前环境没有连接真实手机；所有“移动端”数据来自 Edge headless 390×844 DPR3 设备模拟和 CPU 8x 节流，不能视为真实手机性能。

## 13. 修复前后性能对比

同一类设备/同为本机 Edge headless 浏览器无头环境，390×844 DPR3；修复前为原实现，修复后为 low 档：

| 指标 | 修复前 | 修复后 |
|---|---|---|
| 首屏出现时间（CPU 8x，low） | 约 74.9s 才可进入 | 约 12.4s 可进入（8x 节流）；未节流约 2.3-2.6s |
| 可漫游时间（low） | 与 74.9s 相同 | 未节流约 2.3-2.6s；8x 约 12.4s |
| 完整增强加载时间（low） | 同步阻塞，几乎等同进入 | 未节流约 9.6s（后台完成，不阻塞漫游） |
| 最长主线程阻塞（8x） | 约 73.2s 单次长任务 | 约 9.8s 单次长任务（仍需继续优化） |
| 首次进入 FPS（桌面 headless） | 未单独测得 | low benchmark 169.6fps（本机 RTX 5070） |
| Context Lost | 未发生 | 测试期间无 Context Lost；已支持事件恢复提示 |

> 瓶颈仍存在：基础 build + first render 在 8x 节流下约 9.8s 单次长任务，后续可继续把基础构建阶段拆成帧任务以进一步降低普通手机首次等待。

## 14. 启动和使用说明

```bash
cd zhilan-campus
node tools/build.cjs
npm run local                         # 仅本机 http://127.0.0.1:3000/
npm run local -- --host 0.0.0.0 --port 3000  # 显式开放局域网；同 Wi-Fi 手机访问 http://<电脑LAN IP>:3000/?q=low
node tools/build.cjs --check
npm test                              # community + lan；runtime 见下
node --test tests/runtime.test.mjs    # 需要 Edge/Chromium 可执行
```
- 手机优先 `?q=low`；桌面可 `?q=medium` / `?q=high`；画质按钮右下角可循环切换。
- 本地开发服务不是公网生产服务；请勿暴露到公网。
- 升级/排错：先看加载遮罩阶段文案；失败时点重试或基础兼容模式；Console 查看阶段错误。

## 15. 未解决问题及下一步建议

1. **仍有长时间主线程任务**：CPU 8x 下基础构建+首次渲染约 9.8s，需继续把 `build()`/首帧分帧（分片生成/渐进几何/首次着色器编译分阶段）。
2. **真实手机未验证**：需在至少 2-3 台不同 Android/iOS 真机（含中低端）记录首屏、可漫游、增强完成、长任务、FPS、Context Lost。
3. **后台增强仍有偶发 100-600ms 卡顿**：主要来自细节任务后 dirty render 与几何/材质切换；可进一步合并 flush 周期、减少 low 档待生成内容。
4. 画质切换完整资源回收/上下文重建的长稳与内存峰值未做 1 小时测试。
5. 可选：为 `tests/walk.cjs` 补 CI 依赖；将 runtime 纳入 `npm test` 或单独 CI 任务。
6. 本轮未开发账号/社交/新 UI，符合范围约束。
