# 芷兰教学楼

常德芷兰实验学校教学楼的第一人称三维漫游，基于 Three.js r160。非官方学习项目，空间布置和尺寸为近似还原，不是测绘图。

## 在线网站与协作

[访问芷兰教学楼](https://zhilan.bond/) · [查看构建和发布结果](https://github.com/snq666/zhilan-campus/actions/workflows/campus.yml)

1. 接受仓库邀请后，从最新的 `main` 新建分支。可在 GitHub 打开下方对应的源码文件，点击铅笔编辑并选择新分支。无需共享账号。
2. 修改 `src/` 下的源码或 `assets/` 素材，不要直接改生成的 `index.html`。本机开发时执行 `npm run build` 和 `npm test`，将新生成的页面一起提交。网页编辑后如需本地预览，请先重新构建。
3. 向 `main` 发起 Pull Request。查看 Campus 检查结果，可下载 `campus-site` 构建包打开其中的 `index.html` 预览场景。确认改动后合并。
4. 合并后重新从源码构建。只有配置好下方令牌后才会自动发布。请在 Actions 运行摘要中确认“已发布”，不要只看绿色对勾。回退请对相应 PR 执行 Revert 后再合并。

### 正式网站配置（仓库管理员）

- 正式站为 Cloudflare Pages 项目 `zhilan`，生产分支 `main`。发布包只有生成的 `index.html` 和 `deploy/_worker.js`。后者处理访问统计、留言墙及照片接口，沿用 Pages 后台已有的 D1 绑定 `DB`。不要更改绑定、提交数据库或覆盖线上数据。本地 `server/` 不会上传。
- 在 Settings → Environments → production 中限制部署分支为 `main`。环境变量 `CLOUDFLARE_ACCOUNT_ID` 指定目标账户；环境密钥 `CLOUDFLARE_API_TOKEN` 使用仅限目标账户的 Cloudflare Pages 编辑令牌。不要把令牌写进代码、日志或聊天。配置后在 Actions → Campus → Run workflow 选择 main 可手动发布。
- 仅授予可信任的协作者写入权限。能合并到 main 的成员也能改变发布逻辑和线上接口，合并前应核对工作流、依赖和后端改动。

## 运行

- 只看场景：先执行 node tools/build.cjs，再用支持 WebGL 的浏览器打开根目录 `index.html`，无需联网或安装依赖。建议启用硬件加速。
- 开发、体验留言墙和「我的芷兰」：安装 Node.js 24 或更高版本，在仓库根目录执行：

```sh
node tools/build.cjs
node server/local.mjs
```

打开 http://127.0.0.1:3000 ，用 Ctrl+C 停止。默认只监听本机，可设环境变量 PORT 改端口。以上两步也可用 `npm run build` 和 `npm start`。不需要安装第三方运行时依赖。

## 操作

- 电脑：WASD 移动，Shift 快走，拖动环视，空格跳跃及二段跳，1–7 切换楼层，R 复位。右下角进入沉浸模式，Esc 退出。
- 手机：默认横屏。左侧摇杆移动，滑动画面环视，轻点右下角图标跳跃，再点一次二段跳。靠近可操作的门窗时轻点画面。手机界面不显示楼层和社区入口。
- 飞行：电脑按 B 或点击飞行模式，手机点右上角飞行图标。向前移动时沿镜头方向飞行，可穿墙。电脑按空格上升、C 下降、Shift 加速；手机按住上下箭头升降。关闭飞行返回起飞点。

## 从哪里改

不要直接编辑生成的 index.html。修改源码后重新构建、刷新浏览器，提交时一并带上重新生成的文件。脚本按 tools/build.cjs 中的 order **顺序拼接，共享同一作用域**，不是独立 ES 模块。保留函数名中的数字后缀有助于定位不同阶段的逻辑。

| 路径 | 内容 |
| --- | --- |
| src/page.html、style.css | 页面模板、控件与布局 |
| src/core.js | 参数 schema、材质、构件、纹理加载 |
| src/building.js | 平面规划、教室、课桌、教材和办公室 |
| src/stairs.js、terrace.js | 楼梯、卫生间、阶梯教室、平台与出入口 |
| src/grounds.js、landscape.js、figure.js | 首层、庭院、雕塑及环境 |
| src/navigation.js | 世界构建、碰撞、行走和跳跃 |
| src/render.js、community.js | 渲染、键鼠触屏、视角、沉浸模式与社区交互 |
| assets/ | 构件源文件和 GLB、雕塑遮蔽数据、31 张书封 |
| server/ | 本机 HTTP 入口、SQLite 建表及社区接口 |
| tests/ | 构建一致性、社区和行走回归测试 |

### 场景开发

单位为米，Y 轴向上。标准层从二楼开始（索引 0，高度 0），一楼单独生成。修改房间轮廓时要同时核对 plan、firstFit、support、move、groundHeight 以及相关碰撞体。调整门时同时检查正面、侧面、两个方向及门槛高度。浏览器会保存旧参数，修改默认值后可用新浏览器配置测试。

模型大部分由代码生成，不能仅靠一个 GLB 重建。替换书封时保持 assets/covers 的编号和 JPEG 格式，映射在 shelf79、guides80 中。构建器会内嵌图像与模型，不需要资源服务器。

- 编辑 src/figure.js 改变雕塑顶点后，先运行 `node tools/bake.cjs` 重算 assets/ao.bin，另生成 figure-preview.glb，再重新构建。
- assets/forms.sculta 是现有构件的编辑源，已有预编译的 assets/forms.glb。可选用 Sculta CLI 在 assets 目录执行 `sculta eval --scene --strict --out forms.glb --json forms.sculta`。tools/forms.cjs 是早期参数化生成器，运行会重写两个构件文件；已有手工修改时请直接编辑源模型，不要运行生成器。

### 社区与测试

首次启动自动创建 .local/campus.sqlite，初始不含留言或照片。两个浏览器窗口访问同一本地服务即可交互。撤回凭据保存在发布者浏览器里。此服务面向本机开发，不是开放式托管服务。请勿提交本地数据库、个人照片或密钥。

```sh
node tools/build.cjs --check
node --test tests/community.test.mjs
```

测试使用内存数据库，覆盖发布、限流、点赞、回复、撤回和图片读取。可选浏览器回归测试（只需首次安装 Playwright）：

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/walk.cjs
```

已有 Edge 时可以设置 BROWSER_CHANNEL=msedge 代替下载 Chromium。浏览器测试检查四楼平台两扇门的通行及邻墙阻挡。

## 第三方材料

Three.js 许可见 vendor/LICENSE，仅针对该库。书封等第三方素材权利归各自权利人所有，另行分发或使用前请核实授权。
