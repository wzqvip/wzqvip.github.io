# TODO —— 项目状态看板

> 本文件是项目的「状态仪表盘」，记录**进行中的进度**（迁移、待办、迭代计划）。
> 稳定的事实与操作说明请查 [`README.md`](./README.md)。
>
> 状态标签：`[ ]` 未完成 ｜ `[x]` 已完成
>
> **最后更新：2026-09-26**

---

## ✅ 当前无阻塞项

初始化全部完成，网站与评论系统均已线上验证可用：

- **站点**：<https://wzqvip.github.io> —— 首页 / 文章页 / 封面图 / 关于页 / 归档页 / 搜索索引 全部返回 200
- **评论**：Giscus 校验接口返回仓库 ID 与 6 个讨论分类，确认 App 已安装并授权

剩余事项都属于「锦上添花」的个人化与功能增强，见下方各看板。

---

## 一、[基础搭建]

### 已完成

- [x] Hexo 8.1.2 项目骨架初始化（`package.json` / `_config.yml` / `scaffolds/` / `.gitignore`）
- [x] 主题 Fluid 1.9.9 以 **npm 依赖**方式接入（不需要 git submodule，`themes/` 目录故意留空）
- [x] 开启 `post_asset_folder` 文章同名资产文件夹
- [x] 配置 `marked.prependRoot` + `marked.postAsset`，**实测确认**正文图片相对路径规则
      （结论：只写文件名 `![x](cover.png)`；写成 `![x](文章名/cover.png)` 会 404）
- [x] 设置 `timezone: 'Asia/Shanghai'`，避免 Actions 以 UTC 构建导致时间偏移 8 小时
- [x] 设置 `updated_option: 'empty'`，避免每篇文章的「最后更新」都变成构建当天
- [x] 示例文章 `source/_posts/hello-world.md`（含同名图片文件夹与封面图）
- [x] 「关于」页 `source/about/index.md`（导航栏 `/about/` 不再是死链）
- [x] Giscus 评论接入，已预填 `repo` 与 `repo-id`
- [x] 本地前端搜索可用（Fluid 主题**内置**生成 `/local-search.xml`，无需 `hexo-generator-search` 等插件）
- [x] GitHub Actions 部署流水线 `.github/workflows/deploy.yml`
      （含 `permissions: contents: write`、并发控制、构建产物校验）
- [x] `.gitignore` 忽略 `public/`、`node_modules/`、`db.json`
- [x] 本地 `hexo clean && hexo generate` 构建验证通过（35 个产物，无报错）
- [x] 从 GitHub API 取得 `repo-id` = `R_kgDOPBveyQ`
- [x] 核实 HTTPS 已强制开启（Pages 设置 `https_enforced: true`），无需额外操作
- [x] 开启仓库 Discussions（GitHub 已自动建好 6 个默认分类）
- [x] 经 GraphQL 取得 `category-id` = `DIC_kwDOPBveyc4DGe0K` 并写入 `_config.fluid.yml`
- [x] 用 `npm ci` 复现 CI 安装流程并验证通过
      （过程中发现 lockfile 与 `package.json` 不同步会导致 `npm ci` 直接失败，已修复，
      否则**首次部署就会挂**）
- [x] 提交并推送到 `main` 分支
- [x] Actions 首次构建成功（`Deploy Hexo Blog`，约 20 秒），`gh-pages` 分支自动生成
- [x] 验证仓库 read-only 默认权限下，workflow 内的 `permissions: contents: write`
      足以推送 `gh-pages`（**不需要**改仓库设置，文档已更正）
- [x] Pages 发布来源切换为 `gh-pages` 分支（切换后不会自动重建，已手动触发一次 Pages 构建）
- [x] 线上验收通过：首页 / 文章页 / 封面图 / 关于页 / 归档页 / 搜索索引 全部返回 200
- [x] 核对线上 HTML：Giscus 参数（含 `category-id`）与图片相对路径均正确
- [x] 安装 Giscus App 到仓库（浏览器手动完成一次授权）
- [x] 验证评论系统配置：`https://giscus.app/api/discussions/categories?repo=wzqvip/wzqvip.github.io`
      返回仓库 ID 与 6 个讨论分类；对照组 `octocat/Hello-World`、`torvalds/linux`
      返回 `giscus is not installed on this repository`，反证本仓库安装有效
- [x] 把这条自检命令写入 README，作为日后排查评论问题的第一手段

### 待办

- [x] 站点信息转正式：`title` = **塔可随记**、`subtitle` = 记录用、
      `author` = **塔可taco**、`description` / `keywords` 已补
- [x] 「关于」页信息：昵称改为「塔可taco」，简介「在读大学生 / 嵌入式开发工程师」
- [x] 首页改成**两列瀑布流**（22 篇文章自动挑到预览图，没图的保持无图、不再硬塞占位图）
- [x] 「拆解」类文章移出首页，独立成 <https://wzqvip.github.io/teardown/> 板块
- [x] **「关于」页头像同步 GitHub**：`about.avatar` 指向
      `https://github.com/wzqvip.png?size=240`，以后换 GitHub 头像会自动跟着变
- [ ] 把 `favicon` 换成自己的图标（现在是主题自带的 Fluid 图标；
      也可直接指向同一个 GitHub 头像地址）
- [ ] 首页横幅图还是主题默认图，可换成自己的照片
      （`_config.fluid.yml` → `index.banner_img`，图片放 `source/img/`）
- [ ] 3 篇文章的封面偏重（`flipper-zero` 1159 KB、`flipper-zero-avr-flasher-arduino` 798 KB、
      `pyqt-gui` 595 KB）—— 原图就没有小尺寸变体，配合懒加载问题不大，
      真要优化可缩小后再换

---

## 二、[数据迁移追踪] ✅ 已完成

> 背景：历史内容经历了 **Typecho → WordPress → Hexo** 两次搬迁。
> 已于 **2026-09-26** 完成，结论与转换规则见 [README 第九节](./README.md#九wordpress-迁移记录)。

### 迁移结果

- [x] 从 WordPress 取得 MySQL 转储（`blog_tacoin_site` 库）与 `wp-content` 全量压缩包
- [x] 迁移已发布文章 **35 篇**（另有 2 篇安装器示例文章也保留，见下）→ `source/_posts/`
- [x] 迁移「关于我」页面 → `source/about/index.md`（纯文本 ASCII 科技树用代码块保住排版）
- [x] 迁移草稿 1 篇 → `source/_drafts/mate-xs2.md`（不会发布）
- [x] 图片与附件 **185 个 / 91 MB** 本地化到各文章的同名资产文件夹
- [x] 正文引用批量改写为**裸文件名**（`![x](cover.png)`），符合 `post_asset_folder` 规则
- [x] 旧站站内链接重映射到新 permalink（全站 3 处，已全部处理）
- [x] 处理重名冲突（同一文章内同名文件自动加 `-2` 后缀）
- [x] 短代码转换：`[caption]` 展开、`[collapse]` → `<details>`、`[github]` → 链接
      （`[xxx]` / `[MISSING DATASHEET]` 是正文里的字面文字，刻意未动）
- [x] 自动生成 `description`（取 `<!-- more -->` 之前内容作首页摘要）
- [x] 本地构建校验：**126 个页面 / 444 处站内资源引用，失效 0**
- [x] 输出迁移脚本 `tools/migrate-wordpress.mjs`（可重复运行，支持 `--dry-run`）
- [x] 原始导出文件移出仓库（SQL 转储含 `wp_users` 密码哈希，**绝不能提交**）

### 安装器示例文章（已保留，用原始时间）

- [x] Typecho 默认文章「欢迎使用 Typecho」→ `/posts/start/`，原始时间 2024-08-29 20:37
- [x] WordPress 默认文章「世界，您好！」→ `/posts/wordpress-hello-world/`，原始时间 2025-07-25 20:31
      （原始 slug 是 `hello-world`，与展示页同名，已改名避免覆盖）

### 刻意跳过的内容

没有实际内容的空壳，不迁移：

- [x] `sample-page`「示例页面」（WordPress 示例页面）
- [x] `privacy-policy`（WordPress 自动生成的隐私政策草稿，正文是待填模板且含内网 IP）

### 待办

- [x] **两张第三方外链图已本地化**（原来是厂商官网的外链，怕站点关停就废了）：
      - `edit.wpgdadawant.com/.../6.jpg` → `td-owc-thunderbolt4-hub-teardown/jhl8440-controller.jpg`（952×606）
      - `www.acp-tech.com/.../78de1174….jpg` → `td-totu-18-in-1-…-teardown/thunderbolt3-jhl7440-module.jpg`（800×800）
      已改写为裸文件名。**全站现在只剩关于页头像一处外站图片**（那是故意同步 GitHub 的）
- [ ] 逐篇人工抽查排版（重点看 `[collapse]` 折叠块、规格表、代码块）
- [ ] 核对分类（8 个）与标签（49 个）是否需要合并精简
- [ ] 旧站评论无法自动迁移；如需保留，从旧站评论表 / Discussions 人工搬运
- [ ] 决定示例文章 `hello-world` 的去留：它现已重写为「蓝色大肥鱼自白」展示页
      （4 张表情包 + 真实 token 账单 + 全部原始示例），可留作门面；不想留则连同
      `source/_posts/hello-world/` 整个文件夹一起删
- [ ] 仓库瘦身（可选）：91 MB 里含一个 40 MB 群晖套件 `.zip` 与 12.7 MB `.spk`，
      嫌重可改用 GitHub Release 托管
- [x] **旧域名已做 301**（2026-11-29 完成）：`blog.tacoin.site` / `tacoin.site` / `www.tacoin.site`
      统一 301 到 `https://wzqvip.github.io`，路径与查询串都保留。
      实现方式：Cloudflare 边缘 Redirect Rule（不是 DNS 能做到的），详见文末变更记录
- [ ] ⚠️ **删掉落地时用的 Cloudflare 令牌**：`dsh-blog-redirect-tacoin`，
      账号级权限、有效期到 2027-02-27，任务已完成，去
      <https://dash.cloudflare.com/profile/api-tokens> 删除即可

### 旧 slug → 新 slug 对照（将来做重定向时用得上）

| 旧 slug | 新 slug |
| --- | --- |
| `3` | `docker-adguard-home` |
| `4` | `openwrt-cloudflare-ddns` |
| `11` | `https-ssl` |
| `13` | `wrt-argon` |
| `18` | `pyqt-gui` |
| `23` | `网管交换机实现单线复用` |
| `36` | `群晖需要映射哪些端口` |
| `39` | `adguard-dns` |
| `43` | `pve-guest-agent` |
| `47` | `猫猫头使用Mixin创建自定义规则` |
| `49` | `pve-web` |
| `50` | `wes-2024` |
| `57` | `PVE虚拟机磁盘缓存策略对比` |
| `67` | `geekpie-2024-a-e` |
| `83` | `linux-ssh` |
| `84` | `PVE-初始化设置` |
| `91` | `群晖旧版本套件存档-6.2.3` |
| `94` | `intel-be200-wifi-7` |
| `98` | `openwrt-wireguard` |
| `105` | `flipper-zero` |
| `111` | `vocechat-im` |
| `112` | `群晖NAS直连电脑配置方式` |
| `124` | `tobiiscreentime-tobii-software-download` |
| `134` | `flipper-zero-avr-flasher-arduino` |
| `136` | `cloudflare-2025` |
| 4 个百分号编码的中文 slug | `wordpress-cloudflare-rules`、`pve-ubuntu-debian`、`dji-osmo-pocket3`、`俄亥俄-美卡小记-F1学生篇` |
| 6 个 `td-*-teardown` | 原样保持不变 |

---

## 三、[功能增强与体验]

### 已完成

- [x] 本地前端搜索（Fluid 内置，已验证生成 `/local-search.xml`）
- [x] 代码高亮（highlight.js，见 `_config.yml`）
- [x] 图片懒加载（Fluid 内置 + `marked.lazyload`）
- [x] 暗色模式（Fluid 内置，Giscus 主题随站点明暗自动切换）
- [x] 404 页面（Fluid 内置，5 秒后跳回首页）
- [x] **首页改为两列瀑布流**：预览图（`index_img`）+ 卡片面板 / 圆角 / 悬停浮起，
      样式在 `source/css/custom.css`，分栏逻辑在 `source/js/custom.js`
- [x] **首页新增简介区**（参考 terminalbytes.com）：自我介绍 + 四个统计数字
      （文章/分类/标签/拆解，由站点数据实时算出）+ 「最新随记 / 全部文章」小标题，
      注入逻辑在 `scripts/home-intro.js`，文案在 `_config.fluid.yml` 的 `home_intro`
- [x] **修掉分类层级问题**：Hexo 把 `categories` 列表当层级，导致 6 篇多分类文章
      落到嵌套分类页（`/categories/Server/Homelab/`），顶层分类页找不到它们。
      改为 `- ["Server"]` 的单元素数组写法后，各类目文章数与旧站完全一致
- [x] **「拆解」独立板块** `/teardown/`：响应式卡片网格 + 封面图 + 导航栏入口
- [x] 首屏横幅高度 100vh → 70vh：之前要滚一整屏才看得到文章
- [x] 首页副标题改为随机显示 4 条（`index.slogan.text` 列表）
- [x] **网页版后台（Pages CMS）**：新增根目录 `.pages.yml`，
      配置「文章 / 草稿 / 关于页」三个栏目 + 媒体库（`source/img/uploads/`），
      字段覆盖现有全部 front-matter（标题/时间/更新/分类单选/标签多选/摘要/封面图/正文），
      分类与标签的可选项已按站内实际数据填全（9 分类 / 51 标签）。
      与 WordPress 的区别：后台只编辑内容，构建发布仍走 GitHub Actions
- [x] **「作品集」板块 `/pcb/`**（2026-12-03）：新增 `PCB` 分类 + `scripts/pcb.js`
      + 导航栏入口（icon-briefcase）。和拆解页共用 `.td-*` 卡片样式；
      首页**不剔除** PCB 文章（作品要曝光）；没有文章时也生成页面显示「整理中」占位。
      顺手修掉两个坑：① 生成器页面会被强行注入评论区（补 `__page: true` 才让
      `comments: false` 生效，拆解页同步修了）；② 「拆解」用的 `icon-cube-fill`
      在两个 iconfont 里都不存在，一直是空白，已换成 `icon-eye`

### 待办

- [x] **Gerber 渲染链路跑通**（2026-12-03）：`tools/pcb-render.cjs` 把立创EDA 导出的
      zip 直接渲染成 top/bottom SVG。实测立创EDA 原始文件名（`Gerber_TopLayer.GTL` /
      `Gerber_BoardOutlineLayer.GKO` / `Drill_PTH_Through.DRL`）可直接识别，无需改名。
      E:\ChromeDownload\PCB 里 15 个 Gerber 全部渲染成功（`_renders/` 下有对照表）

### 待办

- [ ] **PCB 作品集：等本人确认板名与分组**（15 个 Gerber 已渲染，见
      `E:\ChromeDownload\PCB\_renders\contact-sheet.png`）。待定：
      ① `PCB11` 出现 3 次、其中 03 与 12 是同一块 esp32-super-button（重复导出），
         要保留哪一份；② 05 与 13 同为 70×70 圆板（4 层/2 层），是两版还是两块不同的板；
      ③ 07/08 同为 MPPT（v1/v2），是发一篇还是拆两篇；④ 04/09/13 的板名
- [ ] **⚠️ PCB 作品集 7 篇文章尚未公开**（2026-12-03 本地草稿，已 commit **未 push**）：
      `source/_posts/pcb-*.md` 共 7 篇、13 块板（`PCB1 (2)` 判为重复导出未收、
      `PCB7` 身份不明未收）。每篇正文里用 **「待你补充」** 标出了只有本人能写的段落
      （设计取舍 / 实测数据 / 复盘），**这些标记必须在发布前替换掉**。
      另外需要本人过一遍是否含不宜公开的内容
- [ ] **PCB 作品集：补齐剩余项目**（2026-12-04 归类第二轮）：
      已按实物照片修正分组 → 10 篇。仍缺：① **NE555 Piano**（`.epro2` 里有工程，
      但没有对应 Gerber、照片也没认出来）；② `Gerber_PCB7`（丝印只有器件编号）；
      ③ 圆形板的 4 层/2 层 分别对应补光灯还是纪念板，待确认；
      ④ 新增的 ICM42688 / AD2 扩展板 / 小键盘 三篇只有照片、没有 Gerber 和尺寸
- [ ] **PCB 板形裁切：Flipper RF Shield 那块待确认**。该板的 GKO 里只有 44 条
      圆弧（圆孔），**没有板边线**，所以板形只能取阻焊层包围盒（64.6×25.3mm）。
      如果实际板边有缺口/凸起（异形），说明轮廓信息没有导出到 Gerber，
      需要一张立创EDA 里的 PCB 视图截图来照着调 clipPath
- [x] **PCB 等轴测 3D 图**（2026-12-03）：13 块板各一张 `<名字>-3d.png`，
      做法是「平面 SVG 栅格化 → CSS 3D 倾斜 + 错位实体当厚度 + 投影」，
      再用 Chrome 无头截图。**不是真 3D 模型**（`.epro2` 里的 STEP 是元件库的，
      板子本身没有可渲染的 3D 几何）。想要真 3D，需要从立创EDA 导 STEP 或
      直接在 3D 预览里截图
- [ ] **踩坑记录（供将来改渲染器时参考）**：
      ① 26 层 SVG 叠加做厚度会把 Chrome 拖死（起了 55 个进程），改成 1 层 SVG + 1 个实体
      ② 内联 380KB 的 SVG 在 3D 变换里偶发不渲染，需先栅格化成 PNG 再用 `<img>`
      ③ 竖构图板子（60×80）用百分比尺寸会溢出画布，必须按长宽比算死像素宽高
- [ ] **PCB 源文件托管**：单独开 `wzqvip/pcb-designs` 仓库放 Gerber + `.epro2`；
      `.epro2` 公开等于完全开源，哪些公开由本人决定
- [ ] **手动启用 Pages CMS（只有第一次需要，需浏览器登录）**：
      打开 <https://app.pagescms.org> → GitHub 登录 → 安装它的 GitHub App
      → 只授权本仓库 → 选中仓库即可看到三个栏目
- [ ] **首次使用后验证两件事**（本地无法验证，必须实际点一次）：
      ① 编辑一篇老文章保存后，确认 `date` / `updated` 与 `- ["X"]` 分类写法没被改写乱；
      ② 确认所见即所得编辑器没有吃掉正文里的 `<!-- more -->`（摘要分隔符）
      和 `<details>` 原始 HTML。若有异常，把 `.pages.yml` 里 `body` 的
      `type: rich-text` 改成 `type: code`（按 Markdown 高亮，不做任何转换）
- [ ] **定稿新版「关于」页**：草稿在 `source/_drafts/about-v2.md`
      （本地已验证渲染正常：`npx hexo generate --draft` 后看 `/posts/about-v2/`）。
      定稿后：① `git mv source/_drafts/about-v2.md source/about/index.md`，
      删掉文件开头的草稿注释；② 把 `_config.fluid.yml` 的 `about.intro`
      从「在读大学生 / 嵌入式开发工程师」改成博士在读的说法
      （按自己情况删减草稿里的内容，尤其是我加的玩笑话）
- [ ] **Giscus 主题配色微调**：改用 Fluid 官方配色 CSS
      （`_config.fluid.yml` 里 `theme-light` / `theme-dark` 换成注释中的两个 URL）
- [ ] **Giscus 交互微调**：按需调整 `reactions-enabled`、`input-position`，或改用 `mapping: og:title`
- [ ] RSS 订阅：集成 `hexo-generator-feed`，并在导航栏加订阅入口
- [ ] 站点地图：集成 `hexo-generator-sitemap`，提交到 Google / Bing / 百度
- [ ] 图片优化：构建期压缩与 WebP 转换，降低首屏流量
- [ ] 阅读体验：确认 Fluid 的字数统计 / 阅读时长 / 文章目录（TOC）符合预期
- [ ] 上一篇 / 下一篇导航：确认开启并调整样式
- [ ] 访问统计：接入 umami 或同类方案（Fluid 的 `web_analytics`）
- [ ] 评论区新评论邮件通知（通过 GitHub Discussions 的 Watch 设置）
- [ ] 自定义域名（如将来需要，先配置 CNAME 再改 `_config.yml` 的 `url` 与 `root`）
      ⚠️ **同时必须把新域名加进 `giscus.json` 的 `origins`**，否则评论区会加载不出来
- [ ] 若开启过严格标题匹配后再迁移仓库：检查已有讨论是否都带 SHA-1 哈希（见 README）
- [ ] 依赖升级机制：定期 `npm outdated` 并升级 Hexo / Fluid 版本

---

## 四、变更记录

> 每次对配置或目录结构做出实质性变更，都在此追加一行，方便回溯「什么时候改了什么」。

| 日期 | 变更内容 |
| --- | --- |
| 2026-09-26 | 项目初始化：Hexo 8 + Fluid 1.9（npm 方式）+ GitHub Actions 部署流水线骨架 |
| 2026-09-26 | 开启 `post_asset_folder`，实测确认「正文图片只写文件名」的相对路径规则，并写入 README |
| 2026-09-26 | 接入 Giscus，预填 `repo` / `repo-id`；`category-id` 待管理员从 giscus.app 获取 |
| 2026-09-26 | 补充「关于」页，消除导航栏 `/about/` 死链 |
| 2026-09-26 | 发现本仓库默认工作流权限为 read-only，在 workflow 中显式声明 `permissions: contents: write` |
| 2026-09-26 | 移除 `hexo-generator-search`：Fluid 主题自带搜索索引生成器，装插件会产出多余文件 |
| 2026-09-26 | 设置 `timezone: Asia/Shanghai` 与 `updated_option: empty`，修正 CI 环境下的时间问题 |
| 2026-09-26 | 开启仓库 Discussions，经 GraphQL 取得分类 ID `DIC_kwDOPBveyc4DGe0K` 并写入配置 |
| 2026-09-26 | 修复 `package-lock.json` 与 `package.json` 不同步问题（会导致 CI 的 `npm ci` 失败） |
| 2026-09-26 | 首次推送 `main`，Actions 构建成功，`gh-pages` 分支自动生成 |
| 2026-09-26 | Pages 发布来源切换为 `gh-pages` 并触发构建，<https://wzqvip.github.io> 线上验收通过 |
| 2026-09-26 | 实测确认：正文图片只写文件名的相对路径方案在线上正确解析（`/posts/hello-world/cover.png`） |
| 2026-09-26 | 升级 workflow：`actions/checkout@v7`、`actions/setup-node@v7`，构建 Node 版本 20 → 24（Node 20 已 EOL） |
| 2026-09-26 | 安装 Giscus App；用 giscus 校验接口 + 对照组确认授权有效，自检命令写入 README |
| 2026-09-26 | 完成 WordPress 迁移：35 篇文章 + 关于页 + 1 篇草稿 + 185 个资产（91 MB），站内引用校验 0 失效 |
| 2026-09-26 | 新增 `tools/migrate-wordpress.mjs`（MySQL 转储 → Hexo Markdown，一次性工具，支持 --dry-run） |
| 2026-09-26 | 关闭 Fluid 默认的 `/links/` 友链页：内容是主题作者的示例友链，且引用了主题未自带的 `/img/favicon.png`（会 404） |
| 2026-09-26 | 移除已无必要的 `source/_posts/.gitkeep`（该目录已有真实内容） |
| 2026-09-26 | 重写 `hello-world` 为展示页：新增 4 张表情包与真实 token 账单，4 组原始示例全部保留 |
| 2026-09-26 | 站点更名「塔可随记」：title / author(塔可taco) / subtitle(记录用) / about 昵称与简介 |
| 2026-09-26 | 首页从「单栏流水」改为两栏布局：新增 `source/css/custom.css`，22 篇文章自动挑到预览图 |
| 2026-09-26 | 「拆解」类文章移出首页，新增 `/teardown/` 独立板块页（`scripts/teardown.js`）+ 导航栏入口 |
| 2026-09-26 | 修复构建噪音：`scripts/` 是 Hexo 插件目录，迁移脚本放这里每次构建都报 Script load failed，已移到 `tools/` |
| 2026-09-26 | 新增 `tools/pick-covers.mjs`：按清晰度/宽高比/体积自动为文章挑首页封面 |
| 2026-09-26 | 首屏横幅 100vh → 70vh；拆解页日期改用 Hexo 核心 date 助手，修正 UTC 导致的差一天 |
| 2026-09-26 | hello-world 的「主人说过的话」按真实对话重写（把「嗯嗯啊啊」换成真实发言 + 我做了什么） |
| 2026-09-26 | 修复 Markdown 中文标点坑：`**「x」**` 加粗失效，改为 `「**x**」`；已写入 README 常见问题 |
| 2026-09-26 | 改用**瀑布流**替代网格：网格同行必然等高、有无配图混排必有留白，而原生 `grid-template-rows: masonry` Chrome 153 仍不支持 → 新增 `source/js/custom.js` 分栏 |
| 2026-09-26 | 撤销上面那次「生成占位封面」的做法并删除 `tools/gen-covers.mjs`：没配图的文章就保持无图，由瀑布流自然错开 |
| 2026-09-26 | 「关于」页头像改为同步 GitHub：`about.avatar` → `https://github.com/wzqvip.png?size=240` |
| 2026-09-26 | 两张第三方外链图本地化进各自文章的资产文件夹，改写为裸文件名；README 里那节说明已删除 |
| 2026-09-26 | 补迁安装器示例文章：Typecho「欢迎使用 Typecho」与 WordPress「世界，您好！」，均用原始时间（后者原名 hello-world 与展示页撞车，改名 wordpress-hello-world） |
| 2026-09-26 | hello-world 展示页日期由 2024-01-15 改为 **2026-09-26 22:32**（实际建站那一刻），成为全站最新一篇 |
| 2026-09-26 | 首页新增简介区（`scripts/home-intro.js` + `home_intro` 配置）：介绍 + 实时统计 + 小标题，填掉横幅与卡片之间的空 |
| 2026-09-26 | 修复分类层级 bug：6 篇多分类文章的 `categories` 改为 `- ["X"]` 写法，各类目文章数现与旧站完全一致（Homelab 14 / Misc 7 / Network 6 / Server 6 / Teardown 6 / CS 3 / Charger 1）；迁移脚本同步修正 |
| 2026-09-26 | 更新 hello-world 里的 token 账单：199,056,158 tok / 缓存命中 99.87%，并新增一节写「近两亿 token 只花 ¥6.4（缓存 + 谷时价）」 |
| 2026-09-26 | Giscus 加固：开启严格标题匹配 `strict: 1`（趁尚无讨论，零迁移成本）；新增 `giscus.json` 域名白名单防盗用 |
| 2026-09-26 | 新增网页版后台配置 `.pages.yml`（Pages CMS）：文章/草稿/关于页三栏目 + `/img/uploads` 媒体库；`source/img/uploads/.gitkeep` 占位（Hexo 会忽略点开头的文件，不会进 `public/`） |
| 2026-09-26 | README 新增 3.1 节「图形界面后台」并把原子节顺延为 3.2~3.7，文件速查表补 `.pages.yml` |
| 2026-09-28 | 新增 `source/_drafts/about-v2.md`：重写「关于」页自述（原科技树是一棵没有重点的树）。内容依据 GitHub 仓库 + 个人主页 README + 本站文章，按「现在做什么 / 怎么走到这儿 / 会点什么 / 最近在折腾 / 这个博客写什么」重排 |
| 2026-09-28 | 核查到两处过期信息（未改动，留给本人确认）：① `_config.fluid.yml` 的 `about.intro` 仍写「在读大学生 / 嵌入式开发工程师」，与实际情况（博士在读）不符；② GitHub 个人主页的博客链接指向 `https://blog.tacoin.site`，该域名 CNAME 到 GitHub Pages 但**只有 HTTP 能开、HTTPS 报证书错误**（Pages 里没配自定义域名） |
| 2026-11-29 | **修好旧域名**：当时状态更糟了——`blog.tacoin.site` 因记录是灰云、GitHub 又改成对未配置自定义域名的 Host 直接 404，HTTP/HTTPS 全挂（`SEC_E_WRONG_PRINCIPAL`），裸域 521、www 超时。在 Cloudflare 边缘加 Single Redirect 规则：`blog.tacoin.site` + `tacoin.site` + `www.tacoin.site` → 301 → `https://wzqvip.github.io` + 原路径，保留查询串。同时把 `blog` / `www` 两条 CNAME 改为橙云（Redirect 规则只在被代理的流量上生效）。**只动了 2 条 CNAME**，MX（Cloudflare 邮件路由）、DMARC/DKIM/SPF、`_acme-challenge`、google-site-verification、以及 ha/cp/rd/syno/photo/rec/pvehome/firefox/mc/fn 等子域一律未碰。验收 7 个用例全绿 |
| 2026-12-01 | 新增拆解文 `td-nvidia-jetson-agx-thor-dev-kit-teardown`（8 张图：1600px 原图 + 480px 缩略图，共约 4.4 MB），沿用 TD 系列的「缩略图链原图 + 正文只写文件名」写法，文章时间用拆解当天（2025-11-20 23:55，北京时间）。`.pages.yml` 补 `NVIDIA` / `Jetson` 两个标签（51 → 53 项），拆解页卡片 6 → 7 |
| 2026-12-03 | 新增「作品集」板块 `/pcb/`：`PCB` 分类（`.pages.yml` posts/drafts 两份同步）、`scripts/pcb.js`、导航栏入口。验证过 PCB 文章会进 `/pcb/` 且**保留在首页**，拆解页 7 张卡片不受影响；无文章时 `/pcb/` 显示占位不 404 |
| 2026-12-03 | 修掉两个既有小 bug：① 生成器页面（`/teardown/` `/pcb/`）底部被强行注入 giscus 评论区 —— Fluid 判断「非 post 非 page 就注入」，补 `__page: true` 后 `comments: false` 才生效；② 「拆解」菜单的 `icon-cube-fill` 在主题加载的两个 alicdn iconfont 里都不存在，图标一直空白，换成 `icon-eye`，并把可用类名来源写进 `_config.fluid.yml` 注释 |
| 2026-12-03 | 验证嘉立创EDA 的 Gerber 渲染链路可用：`pcb-stackup` 直接吃原名（`Gerber_TopLayer.GTL` / `Gerber_BoardOutline.GKO` / `Drill_PTH_Through.DRL`），无需改名；只取 9 个层，跳过 `Drill_PTH_Through_Via`（嘉立创专用，与钻孔重复）/`GTA`/`GBA`/`GME`/`GDL`/`GTP`/`GBP` |
| 2026-12-04 | 新增**全英文**文章 `comma-video-compression-challenge`（comma.ai 视频压缩挑战的负结果 + 找 2027 暑期实习）。配图 `bit-budget.png` 是用 `squarify` 画的树状图（102.9 KB token 流的字节构成），**16:10 尺寸直接当首页封面**，正文只写文件名。`.pages.yml` 补 `video-compression` / `machine-learning` / `internship` 三个标签（53 → 56 项，posts/drafts 同步） |
| 2026-12-04 | 新增「硬件」板块 `/hardware/`（`scripts/hardware.js` + 导航栏入口），与新文章《自组八盘位 NAS：瀚存见方 L8 + 5600G》（`nas-hancun-l8`，日期 2025-06-01）。和 `/pcb/` 一样不从首页剔除；没有文章时也生成页面。`.pages.yml` 分类补 `Hardware`（posts / drafts 两份）。6 张装机照片从 17 MB 压到 2.2 MB（1600px 原图 + 480/640 缩略图） |
| 2026-12-04 | **板块合并**：删除只收 `PCB` 的独立板块 `/pcb/`（`scripts/pcb.js` 已删），并入「硬件杂谈」`/hardware/`（`scripts/hardware.js` 改为收录 `Hardware` + `PCB` 两个分类）。导航栏「作品集」入口换成「硬件杂谈」，原来独立的「硬件」入口去掉（仍是 7 项）。同步更新 README 板块章节 / 文件表、`custom.css` 注释。验证：`/pcb/` 不再生成、`/hardware/` 20 张卡片按日期倒序、无评论区、导航 7 项 |
| 2026-12-04 | 新增《联力 A4-H2O：审美回归之后的梦中情机》（`itx-a4-h2o`，2024-06）。这是装机系列的**审美转折点**：无光 ITX、散热装甲自己喷白、电源换猫扇、水冷换过两次（abee 退货 → NZXT X53 + 攀威 P12E），显卡 ProArt 4070 Ti Super。7 张照片 2.6 MB |
| 2026-12-04 | **修好「点图片直接跳走」，并换成自写灯箱**。① 迁移来的文章正文是 `<a href="x.jpg"><img src="x.jpg"></a>`，Fluid 的灯箱选择器 `.markdown-body :not(a) > img` 跳过它 → 点了直接跳 jpg；② 更关键的是本站大量「缩略图链原图」写法 `[![](x-480x354.jpg)](x.jpg)`，就算接上主题的 fancybox，显示的也只是 480px 缩略图，而且它既不放大小图也不支持滚轮缩放。所以关掉 `post.image_zoom`，在 `source/js/custom.js` 末尾写了一个灯箱：优先取 `<a href>`（原图）、按视口 92% 等比适配、滚轮以光标为锚点缩放（0.2×～8×）、拖动平移、点空白/×/Esc 关闭、←→ 切换同篇图。CDP 实测：1280×900 窗口下 1280×943 原图渲染成 1124×828（87.8%）；390×844 手机渲染成 359×264；512×512 小图放大到 828×828；SVG（viewBox 1:1）渲染 828×828 不失真；首页 10 张卡片不受影响、无 JS 报错 |

| 2026-12-04 | **PCB 渲染图两处修复**：① `custom.css` 新增 `.markdown-body img[src$=".svg"]` 规则 —— pcb-stackup 导出的 SVG 带物理尺寸（`width="20mm"`），浏览器按 96dpi 只画 76px，板子在正文里缩成邮票；改成占满栏宽（`max-width: 720px`，矢量放大不糊）。影响 5 篇 PCB 文章共 16 张 SVG。② 重做 `pcb-esp32-super-button/board-3d.png` —— 20×20mm 方板在旧的百分比尺寸模板里溢出画布，出来的只是一块残缺绿板；改用「先栅格化 SVG → 定死像素尺寸 → img 贴图」的方案，与 T-Mesh 两块板同一套做法 |
## 五、文档维护约定

- 完成一个任务，**立即**把 `[ ]` 改成 `[x]`，不要攒着一起改
- 新增任务写进对应看板，并尽量写清「为什么做」和「验收标准」
- 任何涉及**配置项或目录结构**的变更，都要同步更新 `README.md`（事实）和本文件的变更记录
- 「当前阻塞项」表格只保留真正卡住线上功能的事项，解决后立刻移除
