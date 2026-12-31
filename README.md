# 芷兰教学楼

常德芷兰实验学校教学楼的第一人称三维漫游，基于 Three.js r160。非官方学习项目，空间布置和尺寸为近似还原，不是测绘图。

## 在线网站与协作

[访问芷兰教学楼](https://zhilan.bond/) · [查看构建和发布结果](https://github.com/snq666/zhilan-campus/actions/workflows/campus.yml)

1. 接受仓库邀请后，从最新的 `main` 新建分支。可在 GitHub 打开对应源码文件，点击铅笔编辑并选择新分支。无需共享账号。
2. 修改 `src/` 下的源码或 `assets/` 素材，不要直接编辑生成的 `index.html`。本机开发时执行 `npm run build` 和 `npm test`，将重新生成的页面一起提交。网页编辑后如需本地预览，请先重新构建。
3. 向 `main` 发起 Pull Request。查看 Campus 检查结果，可下载 `campus-site` 构建包，打开其中的 `index.html` 预览场景。确认改动后再合并。
4. 合并后重新从源码构建。只有配置好下方令牌后才会自动发布。请在 Actions 运行摘要中确认“已发布”，不要只看绿色对勾。回退请对相应 PR 执行 Revert 后再合并。

### 正式网站配置（仓库管理员）

- 正式站为 Cloudflare Pages 项目 `zhilan`，生产分支 `main`。发布包只有生成的 `index.html` 和 `deploy/_worker.js`。后者处理访问统计、留言墙及照片接口，沿用 Pages 后台已有的 D1 绑定 `DB`。不要更改绑定、提交数据库或覆盖线上数据。本地 `server/` 不会上传。
- 在 Settings → Environments → production 中限制部署分支为 `main`。环境变量 `CLOUDFLARE_ACCOUNT_ID` 指定目标账户；环境密钥 `CLOUDFLARE_API_TOKEN` 使用仅限目标账户的 Cloudflare Pages 编辑令牌。不要把令牌写进代码、日志或聊天。配置后在 Actions → Campus → Run workflow 选择 main 可手动发布。
- 仅授予可信任的协作者写入权限。能合并到 main 的成员也能改变发布逻辑和线上接口，合并前应核对工作流、依赖和后端改动。

## 运行

- 只看场景：直接用支持 WebGL 的浏览器打开根目录 `index.html`，无需联网或安装依赖。建议启用硬件加速。
- 开发、体验留言墙和「我的芷兰」：安装 Node.js 24 或更高版本（`package.json` 的 `engines.node` 为 `>=24`；构建脚本和本地服务低于 24 时会直接报错提示升级），在仓库根目录执行：

```sh
node tools/build.cjs
node server/local.mjs
```

打开 http://127.0.0.1:3000 ，用 Ctrl+C 停止。以上两步也可用 `npm run build` 和 `npm start`。不需要安装第三方运行时依赖。

### 局域网访问（手机/平板）

开发服务器**默认只监听 `127.0.0.1:3000`**（`npm run local` 或 `node server/local.mjs`），仅本机可访问。需要手机/平板在同一局域网访问时，明确加上 `--host 0.0.0.0`（`npm run local -- --host 0.0.0.0`），启动时会在终端打印本机地址和局域网地址（例如 `http://192.168.1.100:3000/`），并提示这允许同一局域网设备连接。手机/平板需与电脑连接同一 Wi-Fi/局域网；Windows 防火墙首次弹窗时请允许「专用网络」访问。端口或监听地址可改：

```sh
node server/local.mjs --host 127.0.0.1 --port 3000
node server/local.mjs --host 0.0.0.0 --port 8080
```

也支持环境变量 `HOST` / `PORT`。服务只提供页面与社区接口，不暴露任意文件；Host 头仅允许 localhost/回环地址和 IP 字面量。不要把 `0.0.0.0` 端口映射到公网。若无法获取局域网 IP，可在系统网络设置中查询电脑 IPv4 地址后手动输入 `http://<电脑IP>:<端口>/`。

### 浏览器硬件加速与打不开排查

本项目是基于 Three.js 的 3D 场景，建议开启浏览器硬件加速：

- **Edge**：设置 → 系统和性能 → 开启「在可用时使用图形加速」→ 重启浏览器。
- **Chrome**：设置 → 系统 → 开启「使用图形加速（如果可用）」→ 重启浏览器。

如果页面一直显示「正在载入芷兰教学楼…」或白屏：

1. 地址栏打开 `edge://gpu` 或 `chrome://gpu`，查看 `WebGL` / `WebGL2` 是否显示 `Hardware accelerated`。
2. 如果显示 `Unavailable`、`Blocklisted` 或 `Software only`，更新显卡驱动后重启浏览器。
3. 确认浏览器硬件加速已开启，且任务管理器里没有关闭 GPU 进程。
4. 开发服务器需要保持运行：`node server/local.mjs`。

如果浏览器直接显示「无法访问此网站 / ERR_CONNECTION_REFUSED」，这不是硬件加速问题：

- 确认地址是 `http://127.0.0.1:3000/`（不要用 `https://`）；用 `curl http://127.0.0.1:3000/` 或浏览器访问应返回 200。
- 如果浏览器或系统代理拦截了本地地址，把 `127.0.0.1`、`localhost` 加入代理绕过列表。
- 手机访问使用启动日志里的局域网地址，手机和电脑需连接同一 Wi-Fi，Windows 防火墙首次弹窗允许「专用网络」。

## 操作

- 电脑：WASD 移动，Shift 快走，拖动环视，空格跳跃及二段跳，1–7 切换楼层，R 复位。右下角进入沉浸模式，Esc 退出。
- 手机：默认横屏。左侧摇杆移动，滑动画面环视，轻点右下角图标跳跃，再点一次二段跳。靠近可操作的门窗时轻点画面。手机界面不显示楼层和社区入口。
- 飞行：电脑按 **B** 或点击右上/右下「飞行模式」按钮，手机点右上角飞行图标。开启时保留当前位置和视角，可穿过墙、楼板和围墙。电脑按空格上升、C 下降、Shift 加速；手机按住「升 / 降 / 加速」按钮升降。再次关闭飞行会保留当前终点位置和视角，在附近寻找有合法支撑面和碰撞安全的落点；找不到安全落点时提示移动到开阔区域，并保持飞行状态和坐标不变。

## 画质与自动调节

- 画质按钮在 `自动 / 省电 / 均衡 / 高清` 之间循环切换（刷新后生效），也可用 URL 参数 `?q=auto|low|medium|high` 或 `localStorage.ZL.quality` 固定。默认 `auto`：桌面解析为高清；触屏设备只有明确受限（内存 ≤4GB，或核心数 ≤2，或内存 ≤6GB 且核心数 ≤4）才从省电开始，缺少 `deviceMemory`/核心数指标（iOS Safari/Edge 常见）或中高性能设备默认从均衡开始，不再一律压到省电；但仍会根据帧耗时做保守调节。策略函数在 `src/quality.js`，可用 `tests/quality.test.mjs` 验证不同能力组合。
- 三档配置（`src/core.js` 的 `QS`）：渲染像素比 `1 / 1.5 / 2`、最大画布宽 `1280 / 1920 / 2880`、阴影贴图 `1024 / 2048 / 4096`、photo48 分辨率 `256 / 512 / 2048`、光照图集 `128 / 256 / 1024`、离屏浮点缓冲 MSAA `0 / 0 / 4`；Canvas 初始化的 `antialias` 三档均为 `false`，高档 MSAA 仅通过 photo48 的 RenderTarget `samples:4` 实现。低档关闭阴影并使用简化植被/几何与课堂家具 LOD。
- `auto` 模式下 `dynQ` 每 2.5 秒统计一次**连续活跃渲染**期间的帧间隔：只在实际发生 `renderer.render()` 的帧采样，空闲帧不会触发采样且会重置基准（页面失焦/进入后台也会清空窗口，恢复后重新预热）；持续偏低时按 0.1 步进降低渲染像素比，最低到 `0.75` 倍，恢复后再按 0.05 步进回升。降档后至少冷却 7 秒，升档至少 10 秒，避免反复抖动。手动选择低/中/高时不启用动态调节。
- 墙面 `MOBILE_TILE`（手机 mosaic shader 抗走样/抗条纹分支）与 `polygonOffset` 共面层级保留；真机若仍见墙面闪烁，请按报告中的路线在贴近墙面位置验证并记录。

## 性能监视器与基准测试

点击右上角 `性能` 按钮打开独立 PerfMonitor 面板后才开始采样：默认完全不启用（不初始化 GPU Query、不包装 `renderer.render`、不改 `renderer.info.autoReset`）。开启后面板显示 RAF FPS / RAF 帧耗时 / RAF P95 / RAF 1% Low、实际渲染帧/秒、`renderer.render` 调用/秒、CPU Step、CPU Render（`performance.now` 提交耗时，不是 GPU 执行耗时）、GPU Time（仅在支持 `EXT_disjoint_timer_query(_webgl2)` 时异步查询，只覆盖实际渲染帧；否则显示 Unsupported）、Draw Calls / Triangles、画质档位和 DPR。关闭时会停止采样、释放 GPU Query，并恢复原有 `renderer.render` 与 `renderer.info.autoReset`。

开启时 Three.js 统计口径：每帧手动 reset `renderer.info`（`autoReset=false`），累计该帧所有 `renderer.render()`（含离屏光照和后处理）的 calls/triangles；空闲帧沿用上一帧数值。面板每 500ms 更新一次，可隐藏后从「性能」按钮重新打开。

面板中「开始基准测试」自动预热 5 秒、正式采样 20 秒，完成后显示 JSON 报告；**不会自动下载**，需点击「导出 JSON」按钮手动导出。报告包含时间戳、设备/浏览器/画质/DPR、时长、平均 FPS、P50/P95/最大帧时间、CPU step/render 平均耗时、GPU 平均耗时（支持时）、Draw Calls/Triangles 平均与最大、Dropped Frames 等。推荐在室外广场、走廊、普通教室、屈原池/植被等场景分别运行测试；测试时保持稳定移动/视角，不要切换画质。模块在页面失焦时自动中止测试并清理输入状态。

## 诊断数据（本地）

- `src/diag.js` 提供轻量诊断：默认开启一个环形缓冲区，只在浏览器本地 `localStorage`（键 `ZL.diag.v1`，最多 120 条最近事件，另保留最近一次 `prev` 运行记录）保存阶段时间、画质、画布尺寸、renderer 内存、错误/异常与 WebGL context-lost/restored 事件。
- 默认不开启面板；加 `?diag=1` 打开面板，或用 `?diag=0` / `localStorage.ZL.diag='0'` 禁用记录。面板里写明「仅保存在本机浏览器，不上传」，导出的 JSON/复制的文本中 URL 只保留 origin+pathname（自动去掉 query/hash），并带 `storage:{localOnly:true,upload:false,key,maxEvents}` 说明。
- 面板的「清除数据」按钮或控制台 `__zlDiag.clear()` 会清空事件、上次运行记录和本地存储并取消待保存定时器；关闭面板会停止 1 秒刷新定时器。模块不会向任何服务器发送诊断信息。

## 从哪里改

不要直接编辑生成的 `index.html`。修改源码后重新构建、刷新浏览器，提交时一并带上重新生成的文件。脚本按 `tools/build.cjs` 中的 order **顺序拼接，共享同一作用域**，不是独立 ES Modules。保留函数名中的数字后缀有助于定位不同阶段的逻辑。

| 路径 | 内容 |
| --- | --- |
| `src/page.html`、`src/style.css` | 页面模板、控件与布局 |
| `src/quality.js` | 设备能力检测与自动画质策略（`resolveQuality`） |
| `src/diag.js`、`src/perf.js` | 本地诊断记录与可选性能监视器 |
| `src/core.js` | 参数 schema、材质、构件、纹理加载 |
| `src/building.js` | 平面规划、教室、课桌、教材和办公室 |
| `src/stairs.js`、`src/terrace.js` | 楼梯、卫生间、阶梯教室、平台与出入口 |
| `src/grounds.js`、`src/landscape.js`、`src/figure.js` | 首层、庭院、雕塑及环境 |
| `src/navigation.js` | 世界构建、碰撞、行走和跳跃 |
| `src/render.js`、`src/community.js` | 渲染、键鼠触屏、视角、沉浸模式与社区交互 |
| `assets/` | 构件源文件和 GLB、雕塑遮蔽数据、31 张书封 |
| `server/` | 本机 HTTP 入口、SQLite 建表及社区接口 |
| `tests/` | 构建一致性、社区/局域网、质量策略、Worker 契约、浏览器运行时与行走回归测试 |

### 场景开发

单位为米，Y 轴向上。标准层从二楼开始（索引 0，高度 0），一楼单独生成。修改房间轮廓时要同时核对 plan、firstFit、support、move、groundHeight 以及相关碰撞体。调整门时同时检查正面、侧面、两个方向及门槛高度。浏览器会保存旧参数，修改默认值后可用新浏览器配置测试。

模型大部分由代码生成，不能仅靠一个 GLB 重建。替换书封时保持 `assets/covers` 的编号和 JPEG 格式，映射在 shelf79、guides80 中。构建器会内嵌图像与模型，不需要资源服务器。

- 编辑 `src/figure.js` 改变雕塑顶点后，先运行 `node tools/bake.cjs` 重算 `assets/ao.bin`，另生成 `figure-preview.glb`，再重新构建。
- `assets/forms.sculta` 是现有构件的编辑源，已有预编译的 `assets/forms.glb`。可选用 Sculta CLI 在 assets 目录执行 `sculta eval --scene --strict --out forms.glb --json forms.sculta`。`tools/forms.cjs` 是早期参数化生成器，运行会重写两个构件文件；已有手工修改时请直接编辑源模型，不要运行生成器。

### 社区与测试

首次启动自动创建 `.local/campus.sqlite`，初始不含留言或照片。两个浏览器窗口访问同一本地服务即可交互。撤回凭据保存在发布者浏览器里。此服务面向本机开发，不是开放式托管服务。请勿提交本地数据库、个人照片或密钥。

```sh
npm test                 # build --check + community + lan + quality + worker（12 个测试）
npm run test:runtime     # 需要 Edge/Chromium 的浏览器运行时测试（1 个测试）
npm run test:all         # 上面全部（13 个测试）
```

也可以单独运行 `npm run build`、`node tools/build.cjs --check`、`npm run test:quality` 或对应的 `node --test tests/<file>`。GitHub Actions 的 `check` job 运行 `npm test`，单独的 `runtime` job 通过 `browser-actions/setup-chrome` 提供 `CHROME_PATH` 运行 `npm run test:runtime`；`publish` 需要两者同时通过。Worker 契约测试会输出 Node 的 `MODULE_TYPELESS_PACKAGE_JSON` 警告，这是直接导入 `deploy/_worker.js` 的提示，不影响测试或 Cloudflare 部署。

构建检查用于确认生成页面与源码一致；社区和局域网测试覆盖发布、限流、点赞、回复、撤回、图片读取、Host 白名单、监听参数解析、localhost/局域网 Host 静态访问、404、路径穿越拒绝和同源 API。

浏览器回归测试可选（需要 Edge/Chromium）：

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/walk.cjs
```

已有 Edge 时可以设置 `BROWSER_CHANNEL=msedge` 代替下载 Chromium。浏览器测试检查四楼平台两扇门的通行及邻墙阻挡。也可通过 `EDGE_PATH` / `CHROME_PATH` / `BROWSER_PATH` 指定浏览器可执行文件；未设置时按 Windows/macOS/Linux 常见路径探测，找不到会给出明确错误并保留浏览器 stderr/控制台错误。

## 第三方材料

Three.js 许可见 `vendor/LICENSE`，仅针对该库。书封等第三方素材权利归各自权利人所有，另行分发或使用前请核实授权。