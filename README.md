# 塔可随记

基于 **Hexo** 的静态博客，托管在 **GitHub Pages**，由 **GitHub Actions** 全自动构建发布，
评论系统使用 **Giscus**（基于 GitHub Discussions，无后端、无数据库）。

> **这份 README 是本项目唯一的「真相之源」。**
> 所有维护操作（写文章、传图片、改配置）都可以在 GitHub 网页端完成，不需要在电脑上装任何环境。

- 线上地址：<https://wzqvip.github.io>
- 源码仓库：<https://github.com/wzqvip/wzqvip.github.io>

---

## 目录

1. [技术栈与工作原理](#一技术栈与工作原理)
2. [⚠️ 一次性初始化（只需做一次）](#二️-一次性初始化只需做一次)
3. [日常维护：零配置 Web 工作流](#三日常维护零配置-web-工作流)
4. [📷 图片引用规范（最重要）](#四-图片引用规范最重要)
5. [Giscus 配置备忘](#五giscus-配置备忘)
6. [本地预览（可选）](#六本地预览可选)
7. [常见问题排查](#七常见问题排查)
8. [文件职责速查表](#八文件职责速查表)
9. [WordPress 迁移记录](#九wordpress-迁移记录)
10. [首页排版与「拆解」板块](#十首页排版与拆解板块)

---

## 一、技术栈与工作原理

| 组件 | 作用 |
| --- | --- |
| **Hexo 8** | 把 Markdown 编译成静态 HTML |
| **Fluid 主题 1.9** | 页面外观，通过 npm 安装（**不在 `themes/` 目录里**） |
| **GitHub Actions** | 每次提交自动编译并发布 |
| **GitHub Pages** | 免费托管编译产物 |
| **Giscus** | 评论系统，评论存在本仓库的 Discussions 里 |
| **Pages CMS**（可选） | 网页版后台，像 WordPress 一样写文章 / 传图（配置在 `.pages.yml`） |

### 发布流程

```
你改 Markdown / 图片
        │  git push（或在网页端直接提交）
        ▼
   main 分支（只放「源文件」：md、图片、配置）
        │  触发 .github/workflows/deploy.yml
        ▼
   GitHub Actions 在云端 npm install + hexo generate
        │
        ▼
   产物推送到 gh-pages 分支（只放「编译结果」：html/css/js）
        │
        ▼
   GitHub Pages 读取 gh-pages 分支 → https://wzqvip.github.io
```

**你只需要关心 `main` 分支。`gh-pages` 分支是机器自动生成的，绝对不要手动去改它。**

---

## 二、✅ 一次性初始化（已全部完成）

| # | 步骤 | 状态 |
| --- | --- | --- |
| 1 | 开启仓库 Discussions | ✅ 已完成（2026-09-26） |
| 2 | 取得并填写 `giscus.category-id` | ✅ 已完成 |
| 3 | 安装 **Giscus App** 到本仓库 | ✅ 已完成 |
| 4 | Pages 发布来源改为 `gh-pages` 分支 | ✅ 已完成 |
| 5 | 确认工作流权限 | ✅ 无需操作 |

网站和评论系统都已上线验证可用。下面记录完整操作过程，
**只有重建仓库或迁移到新仓库时才需要重做**。

<details>
<summary>📎 展开查看：5 个步骤的完整操作（含一条自检命令）</summary>

#### ① 开启 Discussions

1. 打开 <https://github.com/wzqvip/wzqvip.github.io/settings>
2. **Features** 区域勾选 **Discussions**，保存

开启后 GitHub 会自动建好 6 个默认分类（Announcements / General / Ideas / Polls / Q&A / Show and tell）。

#### ② 安装 Giscus App

Giscus 需要以「GitHub App」的身份在仓库里创建讨论帖，所以必须安装一次。
⚠️ **这一步只能手动做**：安装 GitHub App 必须走浏览器授权流程，命令行无法代做。

1. 打开 <https://github.com/apps/giscus>
2. 点绿色的 **Install** 按钮
3. **Repository access** 选 **Only select repositories**，只勾选 `wzqvip.github.io`
   （不建议选 All repositories）
4. 点 **Install** 完成授权

#### ③ 取得 `category-id`

开启 Discussions 后，用 GraphQL 查分类 ID：

```bash
gh api graphql -f query='{ repository(owner:"wzqvip", name:"wzqvip.github.io") {
  discussionCategories(first:25) { nodes { id name } } } }'
```

也可以直接开 <https://giscus.app/zh-CN> 按提示生成。
本仓库 `Announcements` 分类的实际 ID 是 `DIC_kwDOPBveyc4DGe0K`，已写入 `_config.fluid.yml`。

#### ④ 把 Pages 来源改成 `gh-pages`

```bash
gh api -X PUT repos/wzqvip/wzqvip.github.io/pages \
  -H 'Content-Type: application/json' \
  -f source='{"branch":"gh-pages","path":"/"}'
```

或在网页端：Settings → Pages → Source 选 **Deploy from a branch** →
Branch 选 **`gh-pages`** → 目录选 **`/ (root)`**。

> 这一步必须在 `gh-pages` 分支已经被 Actions 创建出来之后才能做。
>
> 💡 实测经验：**切换来源后 GitHub 不会自动重新构建**，页面可能一直停在
> 「building」甚至返回 404。此时手动触发一次构建即可：
>
> ```bash
> gh api -X POST repos/wzqvip/wzqvip.github.io/pages/builds
> ```
>
> 或在 Actions 页面手动重跑 `pages-build-deployment`。

#### ⑤ 工作流权限

`.github/workflows/deploy.yml` 里已显式声明 `permissions: contents: write`。
本仓库的「默认工作流权限」虽然是 read-only，但**工作流内声明可以覆盖默认值**，
所以不需要去改仓库设置。万一将来推送 `gh-pages` 报 `403`，再去
<https://github.com/wzqvip/wzqvip.github.io/settings/actions>
把 **Workflow permissions** 改成 **Read and write permissions**。

</details>

### 🔍 一条命令自检 Giscus 是否配置正确

之后如果评论出问题，这条命令能直接告诉你卡在哪一步，**不用打开浏览器**：

```bash
curl -s "https://giscus.app/api/discussions/categories?repo=wzqvip/wzqvip.github.io"
```

| 返回结果 | 含义 |
| --- | --- |
| ✅ 仓库 ID + 分类列表 | 一切正常（2026-09-26 实测返回 6 个分类） |
| ❌ `{"error": "giscus is not installed on this repository"}` | **Giscus App 没装**，见上面第 ② 步 |
| ❌ 其他错误 | 按错误文字判断是公开性、Discussions 还是分类 ID 的问题 |

> 这条命令用的正是 giscus.app 配置页背后调用的校验接口。它必须凭
> 「Giscus App 在该仓库的安装凭证」才能列出讨论分类，
> 所以**能返回分类就等于「App 已正确安装并授权」**，这是最可靠的判断依据。

---

## 三、日常维护：零配置 Web 工作流

### 3.1 首选：图形界面后台（Pages CMS）

不想碰 Markdown 的话，本项目已经配好了一个**网页版后台**，
用起来跟 WordPress 差不多：左边选栏目，右边填表单，传图片有媒体库。

**第一次使用（大约 2 分钟，只需做一次）**

1. 打开 <https://app.pagescms.org>
2. 用 GitHub 账号登录 → 按提示安装它的 GitHub App → 授权范围**只勾本仓库**
   （`wzqvip/wzqvip.github.io`）
3. 回到首页选中本仓库，左边就会出现三个栏目：

   | 栏目 | 对应的文件 |
   | --- | --- |
   | **文章** | `source/_posts/` 里已发布的文章 |
   | **草稿** | `source/_drafts/`，写一半的先丢这里，**不会**发布到网站 |
   | **「关于」页** | `source/about/index.md` |

改完点保存，它会自动往本仓库提交一次 commit，
然后 GitHub Actions 照常自动构建发布——等 1~2 分钟刷新网站就能看到。

**后台能改哪些东西**

由根目录的 `.pages.yml` 决定。本项目文章用到的 front-matter 字段
（标题、发布时间、最后更新时间、分类、标签、摘要、首页封面图）
已经**全部**列进去了，正常编辑不会丢字段。
分类、标签的可选项也写在这个文件里——想加个新标签，
先去 `.pages.yml` 里对应的 `values` 列表补一行，再回后台勾选。

> 后台**不能**改 `_config.yml` / `_config.fluid.yml`：那两个文件里全是注释，
> 程序化改写 YAML 会把注释冲掉。改配置仍然手改（见 [3.5](#35-修改站点标题作者等) / [3.6](#36-修改主题外观)）。

**⚠️ 三个坑，掉进去很难受**

1. **文件名就是网址。** 后台新建文章时会让你确认文件名，
   **一定用英文短横线**（比如 `my-new-post`）。更关键的是：
   **文章发布之后不要再改文件名**——网址一变，原来那条评论区就接不上了
   （giscus 是按页面路径匹配评论的）。
2. **分类只能选一个。** Hexo 会把「多个分类」理解成父子层级
   （比如 `Server` 下面挂一个 `Homelab`），所以本站刻意限制为单分类。
   真要一篇挂多个分类，得去 GitHub 直接改 front-matter，写成
   `- ["分类名"]` 这种单元素数组的形式（普通列表会被当成父子层级）。
3. **图片有两套约定，别慌。** 后台上传的图会进 `source/img/uploads/`，
   引用写成 `/img/uploads/文件名`；老文章则是「同名文件夹 + 正文只写文件名」，
   两套都能正常显示，不用去统一。

> 不想用这个后台了？删掉根目录的 `.pages.yml` 即可，博客本身完全不受影响。

### 3.2 备用：网页版编辑器（github.dev）

在仓库任意页面按键盘上的 <kbd>.</kbd>（句号）键，
会用 `github.dev` 打开一个完整的 **网页版 VS Code**，无需安装任何东西。

> 也可以把网址里的 `github.com` 手动改成 `github.dev`，效果一样。

### 3.3 新建一篇文章

**方式 A：网页版编辑器（要自己管图片文件夹时用这个）**

1. 在左侧文件树找到 `source/_posts/`
2. 右键 → **New File**，文件名写 `我的文章.md`
   > 文件名会成为网址的一部分：`我的文章.md` → `/posts/我的文章/`
   > **建议用英文或拼音**，中文会被转义成一长串 `%E6%88%91...`，链接不好看也不好分享。
3. 右键 `source/_posts/` → **New Folder**，建一个**完全同名**的文件夹 `我的文章/`
4. 把图片拖进 `我的文章/` 文件夹
5. 写正文（参考下面的[图片引用规范](#四-图片引用规范最重要)）
6. 左侧源代码管理面板 → 写提交信息 → **Commit & Push**

**方式 B：直接在 GitHub 网页上新建**

1. 打开 <https://github.com/wzqvip/wzqvip.github.io/new/main/source/_posts>
2. 文件名填 `我的文章.md`，内容最上方必须有 front-matter（见下）
3. 提交后，再单独上传图片到同名文件夹（`Add file` → `Upload files` 时，
   在文件名里带上文件夹名，例如 `我的文章/cover.png`，GitHub 会自动建目录）

### 3.4 文章的 front-matter（头部信息）

每篇文章开头的 `---` 之间的部分：

```yaml
---
title: 文章标题            # 显示在页面上的标题
date: 2024-06-01 10:00:00  # 发布时间，务必手写，否则会取构建时刻
tags:
  - 标签A
  - 标签B
categories:
  - ["分类B"]              # ⚠️ 外面这对中括号不能省，原因见下
description: 一句话摘要，用于搜索引擎和分享卡片
# index_img: /posts/my-post/cover.png   # 首页卡片封面，必须写 / 开头的根路径
---
```

> ⚠️ **`date` 一定要手写。** 如果省略，Hexo 会取文件时间，
> 而在 Actions 环境里文件时间是「构建那一刻」，每次发布都可能变。

> ⚠️ **分类一定要写成 `- ["分类B"]`。** Hexo 会把 `categories` 列表里的多项
> 当成**父子层级**：写 `- Server` + `- Homelab` 会得到「Server 的子分类 Homelab」，
> 顶层 `/categories/Homelab/` 就找不到这篇文章。套一层中括号（单元素数组）
> 才是「一个平级分类」。本站每篇只挂一个分类，详细来龙去脉见
> [第九节](#九wordpress-迁移记录)的转换规则。

### 3.5 修改站点标题、作者等

编辑根目录 `_config.yml` 最上面的 `# Site` 区域，提交即可：

```yaml
title: 塔可随记
subtitle: 记录用
author: 塔可taco
description: 塔可的随记本。在读大学生 / 嵌入式开发工程师……
```

### 3.6 修改主题外观

编辑根目录 `_config.fluid.yml`。**不需要**把官方配置整份复制过来，
只写要改的那几项就行，其余自动沿用主题默认值。

> 完整可改项清单在 `node_modules/hexo-theme-fluid/_config.yml`
> （该文件只在本地 `npm install` 后存在，也可以在
> [GitHub 上查看](https://github.com/fluid-dev/hexo-theme-fluid/blob/master/_config.yml)）。

### 3.7 查看部署状态

每次推送后，打开 <https://github.com/wzqvip/wzqvip.github.io/actions>
可以看构建进度。绿色 ✅ 表示已上线，红色 ❌ 表示构建失败，点进去看日志。

---

## 四、📷 图片引用规范（最重要）

本项目开启了 Hexo 的 `post_asset_folder`（文章同名资产文件夹），
**文章和它的图片文件夹必须同名并放在一起**：

```
source/_posts/
├── hello-world.md          ← 文章本体
└── hello-world/            ← 同名文件夹，专门放这篇的图片
    ├── cover.png
    └── sub/
        └── pic.png         ← 支持子目录
```

### 构建后图片去哪了

```
文章页面： https://wzqvip.github.io/posts/hello-world/
图片：     https://wzqvip.github.io/posts/hello-world/cover.png
```

图片被发布到**和文章页面同一个目录**下。

### 因此，正文里要「只写文件名」

| Markdown 写法 | 实际生成 | 结果 |
| --- | --- | --- |
| `![封面](cover.png)` | `/posts/hello-world/cover.png` | ✅ **推荐** |
| `![封面](./cover.png)` | `/posts/hello-world/cover.png` | ✅ |
| `![封面](sub/pic.png)` | `/posts/hello-world/sub/pic.png` | ✅ 子目录 |
| `![封面](hello-world/cover.png)` | `/hello-world/cover.png` | ❌ **图片裂开** |
| `![封面](/posts/hello-world/cover.png)` | 同上 | ⚠️ 能显示，但改文件名就失效 |

> **最常见的错误就是多写了一层文件夹名。**
> 记住口诀：**文章里写图片，只写文件名。**

这一行为由 `_config.yml` 里的两项共同保证，**请不要改动**：

```yaml
post_asset_folder: true   # 开启文章同名资产文件夹
marked:
  prependRoot: true       # 给站内图片路径补上 /
  postAsset: true         # 把文件名解析成资产文件夹里的真实地址
```

### 特殊情况：首页封面图（`index_img` / `banner_img`）

这两个是 **front-matter** 里的字段，**不走**上面的解析规则，
必须写「以 `/` 开头的站点根路径」：

1. **推荐：直接指到该文章资产文件夹里的图** ——
   写 `index_img: /posts/my-post/cover.png`
   （图片本身仍然放在 `source/_posts/my-post/`，和正文图共用一个位置，
   不用为了封面再拷一份到公共目录）
2. **后台上传的图** —— 写 `index_img: /img/uploads/xxx.png`
   （图片在 `source/img/uploads/`，这个目录是公共图片库，不归属某篇文章）

> 如果写 `index_img: cover.png`，会变成 `/cover.png` → 404。
> 反过来的坑：正文里的图片**不能**写根路径 `/posts/my-post/cover.png`——
> 正文走 `postAsset` 解析，只写文件名 `cover.png` 就行，写成根路径虽然也能显示，
> 但一旦将来改 permalink 就全断了。

### 点图片放大（灯箱）

正文里的图片点一下会**全屏弹出预览**：

| 操作 | 效果 |
| --- | --- |
| 点图片 | 弹层打开，图片按窗口大小等比铺满（占视口 92%，小图会放大、大图会缩小） |
| 滚轮 | 以光标为中心缩放（0.2×～8×） |
| 按住拖动 | 放大后平移 |
| 点图片外的空白 / 右上角 × / <kbd>Esc</kbd> | 关闭 |
| <kbd>←</kbd> <kbd>→</kbd> | 同一篇文章里上一张 / 下一张 |

**这套灯箱是自己写的**（`source/js/custom.js` 末尾 + `custom.css` 第 5 节），
主题自带的 `post.image_zoom`（fancybox）已在 `_config.fluid.yml` 里关掉。
换掉它的原因有两条：

1. 主题的选择器是 `.markdown-body :not(a) > img`，**跳过被 `<a>` 包住的图片**。
   而本站大量用「缩略图链原图」的写法：

   ```markdown
   [![](modules-480x354.jpg)](modules.jpg)
   ```

   主题会忽略它，点开只会显示那张 480px 的缩略图，看着根本没放大。
   现在的灯箱**优先取 `<a href>`**（也就是原图），没有链接才退回 `img` 的 `src`。
2. fancybox 不会放大比视口小的图，也不支持滚轮缩放。

> 想让某张图**点开的是别的地址**（比如外链原图）？照上面的写法套一层链接即可。
> 反过来，如果某张图外面套的是「指向页面」的链接（比如点缩略图进另一篇文章），
> 灯箱会放行，不会劫持。

---

## 五、Giscus 配置备忘

| 项目 | 当前值 |
| --- | --- |
| 评论系统 | Giscus（基于 GitHub Discussions） |
| 绑定仓库 | `wzqvip/wzqvip.github.io` |
| 仓库 ID（`repo-id`） | `R_kgDOPBveyQ` |
| 讨论分类 | `Announcements` |
| 分类 ID（`category-id`） | `DIC_kwDOPBveyc4DGe0K` |
| Giscus App 安装 | ✅ 已安装并授权 |
| 映射规则（`mapping`） | `pathname` |
| 严格标题匹配（`strict`） | `1`（已开启） |
| 防盗用限制 | 根目录 `giscus.json`，仅允许本站 + giscus.app + 本地预览 |
| 配置位置 | 根目录 `_config.fluid.yml` → `giscus` 段 |

### 映射规则说明

`mapping: pathname` 表示**用页面路径关联讨论帖**：

- 页面 `https://wzqvip.github.io/posts/hello-world/`
  → giscus 用的搜索词是 `posts/hello-world/`（去掉开头的 `/`，再切掉 `.html` 之类后缀）
  → 它会找**标题中包含**这段文字的讨论
- 好处：**以后改文章标题，已有评论不会丢**（因为搜的是路径，不是标题）
- 代价：如果你改了文件名（等于改了网址），旧评论会「找不到」，等于开一个新讨论

> 💡 **改文件名 = 换网址 = 评论重新开始。** 想保留评论就不要改已发布文章的 `source/_posts/` 下的文件名。

其他可选值：`url`（用完整网址）、`title`（用页面标题）、`og:title`、`specific`、`number`。

### giscus.app 配置页怎么填（对照表）

<https://giscus.app/zh-CN> 只是**配置生成器 / 校验器**，它不会写回你的仓库。

> ⚠️ **不要把页面上生成的那段 `<script>` 贴进博客。**
> Fluid 主题已经自动生成这段代码了（可以在线上页面源码里搜 `var options =` 看到），
> 再贴一遍会出现**两个评论框**。
> 这个页面的正确用途只有两个：① 确认三个前置条件；② 取 `category-id`。

要在页面上对照检查时，按下表选：

| 页面上的选项 | 选什么 | 对应本项目的配置项 |
| --- | --- | --- |
| 仓库 | `wzqvip/wzqvip.github.io` | `repo` |
| 页面 ↔️ discussion 映射关系 | 第 1 项「标题包含页面的 pathname」 | `mapping` |
| 使用严格的标题匹配 | 勾选 | `strict` |
| Discussion 分类 | `Announcements`（公告） | `category` / `category-id` |
| 只搜索该分类中的 discussion | 保持勾选 | 由 `category` 体现 |
| 启用主帖子上的反应 | 勾选 | `reactions-enabled` |
| 输出 discussion 的元数据 | **不**勾选 | `emit-metadata` |
| 将评论框放在评论上方 | 勾选 | `input-position` |
| 懒加载评论 | 不勾 | 未设置 |
| 主题 | ❌ **不要**选「用户偏好的色彩方案」 | 由 `theme-light` / `theme-dark` 接管 |

> **为什么主题不能选「用户偏好的色彩方案」**：那个选项只看**操作系统**的明暗设置。
> Fluid 有站内手动切换按钮，主题模板会读 `data-user-color-scheme` 在
> `theme-light` / `theme-dark` 之间切换；换成 `preferred_color_scheme`
> 会导致「站点切到暗色，评论区还是亮的」。

**要改配置永远改根目录 `_config.fluid.yml` 的 `giscus:` 段**，
提交后 Actions 自动重新部署。在 giscus.app 上点选不会影响你的博客。

### 严格标题匹配（`strict: 1`）

GitHub 搜索讨论用的是**模糊匹配**，标题相近时可能匹配到错误的讨论。
开启后 giscus 改为在讨论**正文里搜索标题的 SHA-1 哈希**来精确定位。

> ⚠️ 官方警告：开启前**已经存在**的讨论必须手工把哈希补进正文，否则会匹配不到。
> 本博客在 2026-09-26 开启此项时还没有任何讨论，因此不需要做任何迁移。
> 但**将来若迁移到新仓库、或先关掉再打开，要先检查是否已有讨论**。

### 防止评论区被别的站点盗用（`giscus.json`）

根目录的 `giscus.json` 用来限制**哪些域名可以加载本仓库的讨论**：

```json
{
  "origins": ["https://wzqvip.github.io", "https://giscus.app"],
  "originsRegex": ["http://localhost:[0-9]+", "http://127\\.0\\.0\\.1:[0-9]+"]
}
```

- `origins`：本站域名，以及 `https://giscus.app`（官方配置页的预览要用）
- `originsRegex`：本地预览（`npm run server` 是 `localhost:4000`）
- 比较方式是**整个字符串完全相等**，不是包含匹配，
  所以 `https://wzqvip.github.io.evil.com` 这种伪造域名会被正确拒绝
- 域名对不上时，giscus 会**直接拒绝加载**

> 🔴 **将来若绑定自定义域名，必须把新域名加进 `origins`**，否则评论区会加载不出来。

### 评论什么时候创建

Giscus 是**懒创建**的：只有当有人**发表第一条评论或表情回应**时，
才会自动在 Discussions 里新建对应讨论帖。没人评论就没帖子，这是正常现象。

---

## 六、本地预览（可选）

只想在网页端写作的话可以跳过本节。想在本地看效果：

```bash
# 需要 Node.js 20 或更高版本（推荐 24 LTS，与线上构建环境保持一致）
npm install          # 安装依赖
npm run server       # 启动本地服务
```

然后访问 <http://localhost:4000>。改文件会自动热更新。

其他命令：

```bash
npm run clean        # 清掉编译缓存（改配置后不生效时先跑这个）
npm run build        # 只编译，产物在 public/
```

> ⚠️ **不要把 `public/` 提交到仓库。** 它已经在 `.gitignore` 里，
> 线上产物由 Actions 生成并推送到 `gh-pages` 分支。

---

## 七、常见问题排查

| 现象 | 原因与解决 |
| --- | --- |
| 图片显示不出来 | 正文里的图片路径多写了一层文件夹名。改成 `![](cover.png)`，见[第四节](#四-图片引用规范最重要) |
| 点图片直接打开了 jpg，还得手动后退 | 旧版问题，已修复（改成全屏灯箱）。如果某张图仍然跳走，说明它外面套的链接**指向的是页面不是图片**，那种灯箱会放行；想改就把它改成 `[![](缩略图.jpg)](原图.jpg)` 的写法 |
| 首页封面图 404 | `index_img` 写的是**根路径**（必须以 `/` 开头），例如老文章用 `/posts/<slug>/xxx.png`，后台上传的图用 `/img/uploads/xxx.png`。写成相对路径会被 `url_for()` 拼错 |
| 评论区显示配置错误 | 先跑[第二节的自检命令](#-一条命令自检-giscus-是否配置正确)定位：报 App 未安装 / Discussions 未开 / 分类 ID 不对，各有对应处理方式 |
| 推送到 `main` 后网站没变化 | 按顺序排查：① 看 [Actions](https://github.com/wzqvip/wzqvip.github.io/actions) 里 `Deploy Hexo Blog` 是否失败；② 确认 Pages 来源仍是 `gh-pages`；③ **耐心等 1～10 分钟**——`gh-pages` 更新后 GitHub 还会再跑一次 `pages-build-deployment`，之后 CDN 仍可能缓存旧版本。想立刻确认是否已生效，可在网址后加个参数绕过缓存，例如 `?v=2` |
| Actions 报 403 / Permission denied | 见[步骤 4](#步骤-4一般不需要确认工作流权限) |
| 文章时间差了 8 小时 | `_config.yml` 里 `timezone` 被改掉了，必须是 `'Asia/Shanghai'` |
| 文章显示的时间对，但归档到了上一个月／上一年 | Hexo 的归档路径按 **UTC** 计算。北京时间凌晨（00:00–07:59）的文章，UTC 还停在前一天，于是会落到上一个归档目录。把发布时间写在 **08:00 之后**即可对齐；只影响 `/archives/` 的目录名，不影响文章页显示的时间 |
| 文章「最后更新」都变成今天 | `_config.yml` 里 `updated_option` 被改回 `mtime` 了。Actions 每次都是全新 clone，所以要用 `empty` |
| 改了配置但线上没反应 | 检查改的是根目录的 `_config.yml` / `_config.fluid.yml`，**不是** `node_modules` 或 `themes/` 里的文件 |
| 搜索结果为空 | 搜索索引是 Fluid 主题自己生成的（`/local-search.xml`），不需要装 `hexo-generator-search` 之类的插件；装重复插件反而会生成多余文件 |
| 写的 `**加粗**` 没生效，页面上直接显示两个星号 | **中文标点的坑**：`**` 后面紧跟中文标点（`「`、`《`、`（` 等）时，Markdown 会认为它不能开启加粗。例如 `以及**「x」**` 渲染不出加粗。**两种解法**：把标点移到外面写 `以及「**x**」`，或在 `**` 前留一个空格写 `以及 **「x」**` |
| 后台（Pages CMS）里看不到本仓库 | 它的 GitHub App 没装或没授权本仓库。重新打开 <https://app.pagescms.org>，退出后重新登录并授权；不确定装没装，去 <https://github.com/settings/installations> 看有没有 `Pages CMS` |
| 后台里改完保存了，网站没变 | 后台保存 = 往仓库提交一次 commit，接下来还是走 Actions。去 [Actions](https://github.com/wzqvip/wzqvip.github.io/actions) 看构建，再按上面「推送后网站没变化」那条等 CDN |
| 后台新建文章后网址是一串 `%E6%88%91...` | 文件名用了中文。新建时把文件名改成英文短横线形式（如 `my-post`）；**已经发布的文章不要为了好看去改名**，改名等于换网址，评论区会接不上 |
| 后台保存后老文章的格式乱了（多出空行、HTML 被改写） | 所见即所得编辑器对原始 HTML 的处理无法提前验证。把 `.pages.yml` 里 `body` 字段的 `type: rich-text` 改成 `type: code`，就变成带 Markdown 高亮的纯文本编辑，不会做任何转换 |

---

## 八、文件职责速查表

| 路径 | 作用 | 能改吗 |
| --- | --- | --- |
| `source/_posts/` | **文章 Markdown 和图片（日常就改这里）** | ✅ 随便改 |
| `source/_drafts/` | 草稿，**不会发布**（本地 `npm run dev` 才能预览） | ✅ 随便改 |
| `scripts/` | **Hexo 插件目录**（Hexo 会自动加载里面的 `.js`）：`teardown.js` 生成拆解板块，`hardware.js` 生成「硬件杂谈」板块（装机 + PCB 合并），`home-intro.js` 往首页注入简介区 | ⚠️ 改前先读注释 |
| `_config.fluid.yml` → `home_intro` | 首页简介区的文案（不用改代码） | ✅ 随便改 |
| `tools/` | 一次性工具（WordPress 迁移、封面挑选、`pcb-render.cjs` 把立创EDA 的 Gerber 渲染成 SVG 预览），**不参与构建** | ✅ 不用管 |
| `source/css/custom.css` | 自定义样式：首页卡片与瀑布流 + 拆解板块网格 | ✅ 随便改 |
| `source/js/custom.js` | 首页瀑布流分栏 + 自写图片灯箱（优先取 `<a href>` 的原图、按视口适配、滚轮缩放、←→ 切换） | ⚠️ 改前先读注释 |
| `source/img/` | 全站公共图片目录（目前是空的；`source/img/uploads/` 是网页版后台的媒体库，老文章的图都在各自的 `source/_posts/<slug>/` 里） | ✅ 可新增 |
| `source/about/index.md` | 「关于」页面 | ✅ 可改 |
| `.pages.yml` | **网页版后台（Pages CMS）的配置**：定义后台能编辑哪些字段 | ⚠️ 改前先读注释 |
| `_config.yml` | Hexo 站点级配置（标题、网址、图片路径规则） | ✅ 谨慎改 |
| `_config.fluid.yml` | 主题外观 + Giscus 评论配置 | ✅ 随便改 |
| `giscus.json` | 评论防盗用：允许加载本仓库讨论的域名白名单 | ⚠️ 换域名时必须同步改 |
| `.github/workflows/deploy.yml` | 自动部署流水线 | ⚠️ 改动需谨慎 |
| `scaffolds/post.md` | 新建文章的模板 | ✅ 可改 |
| `package.json` | 依赖清单 | ⚠️ 需懂 npm |
| `themes/` | **故意留空的目录**，主题从 npm 安装 | ❌ 不用管 |
| `public/` | 编译产物，已被 git 忽略 | ❌ 不要提交 |
| `gh-pages` 分支 | 自动生成的线上产物 | ❌ **绝对不要手动改** |

---

## 九、WordPress 迁移记录

历史内容已完成 **Typecho → WordPress → Hexo** 的搬迁（2026-09-26）。

### 迁移了什么

| 来源 | 数量 | 去向 |
| --- | --- | --- |
| 已发布文章 | 35 篇（另有 2 篇安装器示例文章，见下） | `source/_posts/<slug>.md` |
| 「关于我」页面 | 1 个 | `source/about/index.md`（替换了原先的占位内容） |
| 草稿 | 1 篇 | `source/_drafts/mate-xs2.md`（不会发布） |
| 图片与附件 | 185 个，约 91 MB | 各自文章的 `source/_posts/<slug>/` |

**安装器自带的示例文章也保留了**（作为建站历程的一环，时间用原始时间）：

| 来源 | 标题 | 路径 | 原始时间 |
| --- | --- | --- | --- |
| Typecho 默认文章 | 欢迎使用 Typecho | `/posts/start/` | 2024-08-29 20:37 |
| WordPress 默认文章 | 世界，您好！ | `/posts/wordpress-hello-world/` | 2025-07-25 20:31 |

> WordPress 那篇的原始 slug 是 `hello-world`，与本站的展示页同名，
> 所以改成了 `wordpress-hello-world` 以避免覆盖。

**刻意没有迁移**（没有实际内容的空壳）：

- `sample-page`「示例页面」—— WordPress 示例页面
- `privacy-policy` —— WordPress 自动生成的隐私政策草稿，正文还是待填模板且含内网 IP

### slug（网址）规则

原站有 25 篇的 slug 是 Typecho 遗留的纯数字（形如 `/posts/43/`），迁移时重新生成：

1. **标题里有英文/技术词就提取出来**：`Docker安装 AdGuard Home 广告拦截` → `docker-adguard-home`
2. **提取结果太弱（只有 1 个词、太短、或全是数字）就用中文标题**：`PVE 初始化设置` → `PVE-初始化设置`
3. 原本就是有意义英文 slug 的 6 篇拆解文（`td-*-teardown`）原样保留

> ⚠️ **文件名就是网址。** giscus 评论按 `pathname` 映射，
> 发布后再改文件名会让已有评论「找不到」（见[第五节](#五giscus-配置备忘)）。

### 转换规则（脚本做了什么）

`tools/migrate-wordpress.mjs` 是本次迁移用的一次性工具，主要处理：

- 清理 WordPress Gutenberg 块注释（`<!-- wp:* -->`）
- 短代码：`[caption]` 展开为图片 + 说明文字、`[collapse]` → `<details>/<summary>`、
  `[github]` → 普通链接
  （⚠️ `[xxx]`、`[MISSING DATASHEET]` 这类是作者正文里的**字面文字**，脚本刻意不碰）
- `<!--more-->` → Hexo 的 `<!-- more -->`
- 图片与附件 URL → **裸文件名**（配合 `post_asset_folder`，见[第四节](#四-图片引用规范最重要)）
- 旧站站内链接 → 新 permalink（全站只有 3 处）
- 自动生成 `description`（取 `<!-- more -->` 之前的内容，作为首页摘要）
- 分类写成**单元素数组**：`- ["Homelab"]`（⚠️ 见下）
- 「关于我」页是纯文本 ASCII 科技树，用代码块包住以保住排版

> ⚠️ **分类为什么要包一层方括号**
> Hexo 把 front-matter 里的 `categories` 列表当成**层级**：
> 写成 `- Server` 换行 `- Homelab`，意思不是「两个分类」，
> 而是「Homelab 是 Server 的子分类」，文章会落到 `/categories/Server/Homelab/`，
> `/categories/Homelab/` 里就找不到它了。而 WordPress 的分类是平级的。
> 写成 `- ["Server"]` / `- ["Homelab"]` 才是两个并列分类。
> （这正是本站迁移时踩过的坑：修好之后各类目文章数才和旧站完全对上。）

重新运行（需先恢复备份里的原始导出）：

```bash
node tools/migrate-wordpress.mjs <dump.sql> <uploads目录> [--dry-run]
```

`turndown` 与 `turndown-plugin-gfm` 是 devDependencies，只在跑这个脚本时用得到，**不影响线上构建**。

> 📦 原始导出文件（SQL 转储 + wp-content 压缩包）已移出仓库，存放在
> `C:\Users\WANGZ\Documents\wordpress_migration_backup_2026-09-26\`。
> SQL 转储里含 `wp_users` 密码哈希等敏感数据，**不要提交到任何公开仓库**。

---

## 十、首页排版与「拆解」板块

### 首页：简介区 + 瀑布流（两列独立堆叠）

进首页先是**简介区**（一段自我介绍 + 几个统计数字 + 「最新随记」小标题），
再是**两列瀑布流**的卡片。统计数字是从站点实际数据算出来的，不是写死的
（文章数 / 分类数 / 标签数 / 拆解篇数）。

简介区的文案在 `_config.fluid.yml` 的 `home_intro` 段里改，**不用动代码**：

```yaml
home_intro:
  enable: true          # 整块想关掉就改成 false
  lead: "这里是塔可的随记本。……"
  section_title: "最新随记"
  more_text: "全部文章"
  more_link: "/archives/"
```

> 它的 HTML 是 `scripts/home-intro.js` 在渲染完成后注入的
> （`after_render:html` 过滤器，只在 `index.html` 上生效，分页页是
> `page/N/index.html` 所以不会被重复注入）。这样做是因为主题是 npm 装的、
> 不能只覆盖单个模板文件；改 `node_modules` 又会被 CI 重新安装覆盖掉。

主题默认的首页是「单栏流水」：一行行排下来，没配图就纯文字。
现在改成两列瀑布流，卡片带预览图（有就显示，没有就不显示）、圆角边框，
鼠标悬停会轻微浮起。

它由这几部分配合而成：

| 部分 | 作用 | 位置 |
| --- | --- | --- |
| `index_img` | 文章的预览图（**可选**，没配图的文章不显示图） | 各篇文章的 front-matter |
| 卡片样式 | 卡片面板 / 圆角 / 悬停浮起 / 封面 16:10 | `source/css/custom.css` |
| 分栏脚本 | 把卡片按顺序分进两列，实现瀑布流 | `source/js/custom.js` |

> ⚠️ `index_img` 和**正文**图片的写法不一样：正文里只写文件名，
> 而 `index_img` 走主题的 `url_for()`，必须写**站点根路径**：
>
> ```yaml
> index_img: "/posts/文章文件名/图片名.png"
> ```

#### 为什么要用 JS 分栏，而不是 CSS 网格

**CSS 网格做不到瀑布流**：网格里同一行的两张卡片**必然等高**。只要一篇有配图、
一篇没有，高度差就会变成一片空白 —— 要么卡片内部空一块，要么卡片下方空一块，
怎么调都躲不掉（`align-items: start` 只是把空白从卡片里挪到卡片下面）。

**原生 CSS 瀑布流还不能用**：`grid-template-rows: masonry` 实测在 Chrome 153
仍不支持（`CSS.supports` 返回 false）。

所以改成：用一小段 JS（`source/js/custom.js`，约 60 行，无依赖）把卡片
**按奇数进左列、偶数进右列**分进两个容器，之后每列各自纵向堆叠。

这个做法有三个好处：

1. 分栏后**不需要测量高度、也不需要监听图片加载** —— 每列是独立的纵向流，
   图片加载完那一列自己会长高，天然不会留洞；
2. 从左到右读仍然是时间倒序（第 1 篇左上、第 2 篇右上、第 3 篇左列第二张……）；
3. 窄屏（< 768px）自动保持单列，无需额外处理。

> 脚本是同步执行的（主题把它放在 `<body>` 末尾），会赶在首次绘制前完成分栏，
> 不会出现「先单列再跳成两列」的闪烁。

#### 预览图是怎么挑的

`tools/pick-covers.mjs` 自动为每篇文章挑一张 —— 只从「正文里真正引用过、
且存在于该文章资产文件夹」的图里选，优先「裁成 16:10 后仍够清晰、
宽高比接近 16:10、体积不大」的那张。

```bash
node tools/pick-covers.mjs --dry-run   # 先看会挑哪张，不写入
node tools/pick-covers.mjs             # 写进 front-matter
node tools/pick-covers.mjs --force     # 重新挑一遍（覆盖已有的）
```

**没有可用图片的文章就保持无图**（通常是纯文字笔记）。瀑布流本来就适合
高矮不一的卡片，所以不需要为了对齐给它们硬塞一张图。

想给某篇单独指定封面，直接在 front-matter 里加一行 `index_img` 即可。

### 「拆解」板块：`/teardown/`

硬件拆解（Teardown）类文章**不再出现在首页**，单独放在
<https://wzqvip.github.io/teardown/>，用响应式卡片网格展示，每张都有封面图。

规则只有一条：**文章归到 `Teardown` 分类，就自动进这个板块、并从首页移除。**

```yaml
categories:
  - "Teardown"
```

实现都在 `scripts/teardown.js`（Hexo 会自动把 `scripts/*.js` 当插件加载），它做两件事：

1. 把「拆解」类文章从首页列表剔除 —— 用过滤器，**只动首页**，
   归档页 / 分类页 / 标签页 / 文章页都照常保留；
2. 生成 `/teardown/` 页面。

> **为什么不用 Fluid 自带的 `archive: true`？**
> 它确实能把文章从首页剔除，但同一个字段还被主题的 `in_scope()` 用来判断
> 「当前页面属于哪个作用域」，会给这些文章页悄悄改掉一部分主题特性的生效范围。
> 用过滤器只改首页列表，没有副作用。

### 「硬件杂谈」板块：`/hardware/`

装机记录 + PCB 设计作品合在一个板块里：<https://wzqvip.github.io/hardware/>，
卡片网格，和拆解页是同一套视觉。规则只有一条：
**文章归到 `Hardware` 或 `PCB` 分类，就自动进这个板块。**

```yaml
categories:
  - "Hardware"   # 装机 / 平台折腾
  # 或
  - "PCB"        # 本科期间的板子
```

> 原来有一个只收 `PCB` 的独立板块 `/pcb/`（`scripts/pcb.js`）。2026-12-04 合并进了
> `/hardware/`：从读者角度看「装过哪些机器」和「画过哪些板子」是同一类内容，
> 两张并列的板块页反而分散注意力，按时间倒序排在一起正好是一部硬件折腾编年史。
> `/pcb/` 这个 URL 已经不存在，导航栏入口也换成了「硬件杂谈」。

和拆解页刻意不同的三点（`scripts/hardware.js` 顶部有注释）：

| | 拆解 `/teardown/` | 硬件杂谈 `/hardware/` |
| --- | --- | --- |
| 首页 | **移除**（数量多、对普通读者价值低） | **保留**（作品要曝光） |
| 没有文章时 | 不生成页面 | 生成页面，显示「整理中」占位，避免 404 |
| 卡片样式 | `.td-*` | 复用同一套 `.td-*`，样式只有一处可改 |

> **一个坑：生成器造的页面默认会被强行塞评论区。**
> Fluid 的 `comments.ejs` 判断条件是「既不是 post 也不是 page 就注入」，
> 而 Hexo 给生成器页面的数据里没有 `__page` 标记，于是 `comments: false` 被架空。
> 解决办法是在生成的数据里显式加 `__page: true`（拆解页也一并补上了）。

**PCB 文章的写法**：Gerber 渲染图放进文章同名的资产文件夹，
正文按老规矩只写文件名（见[第四节](#四-图片引用规范最重要)）。

### 想改样式，改哪里

| 想改什么 | 改哪里 |
| --- | --- |
| 卡片颜色 / 圆角 / 悬停 / 封面比例 | `source/css/custom.css` |
| 瀑布流分几列、断点、卡片顺序 | `source/js/custom.js` + `custom.css` 里的 `.index-masonry` |
| 首屏横幅高度 | `_config.fluid.yml` → `index.banner_img_height`（当前 `70`） |
| 首页副标题 | `_config.fluid.yml` → `index.slogan.text`（可写列表，刷新随机显示） |
| 导航栏菜单 | `_config.fluid.yml` → `navbar.menu` |
| 「关于」页头像 | `_config.fluid.yml` → `about.avatar`，当前直接指向 GitHub 头像 |

> **头像是同步 GitHub 的**：`about.avatar` 填的是
> `https://github.com/wzqvip.png?size=240`，所以你在 GitHub 换了头像，
> 关于页会自动跟着变，不需要改代码。想换成本地图片就填 `/img/uploads/xxx.png`
> （用网页版后台传一张即可）。
> 顺手也可以把 `favicon` 设成同一个地址。

> 本地预览：`npm run server`，然后打开 <http://localhost:4000>。

---

## 附：文档维护约定

- 本 `README.md` 记录**稳定的事实**（怎么用、为什么这么设计）
- [`TODO.md`](./TODO.md) 记录**进行中的进度**（迁移、待办、迭代计划）
- 每次配置或结构发生变更，两份文档都要同步更新
