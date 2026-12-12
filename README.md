# 凡的笔记

[访问博客](https://manymf.github.io/fan-log/) · [内容许可](docs/license/index.md)

基于 **VitePress + GitHub Pages** 构建的中文个人博客，记录 **3D 重建与后训练** 研究思考、课程学习历程（CS336 / CS231）与个人随笔。

站点保留原有的圆角头像图标与蓝青渐变明暗双色主题（默认深色模式），支持中文全文搜索、LaTeX 数学公式、脚注、图片点击放大预览，并实现了**侧边栏、近期文章、归档页、标签页全自动生成**——写新文章只需新建一个 `index.md`。

---

## 仓库结构

```text
.github/workflows/deploy.yml    GitHub Pages 自动构建与部署工作流
package.json                    VitePress 脚本与依赖声明
docs/
  .vitepress/
    config.mts                  站点配置、自动侧边栏扫描与中文搜索分词
    theme/                      蓝青渐变自定义主题、自动归档/标签/音乐卡片组件
  public/
    fan-avatar-rounded.svg      站点左上角头像与浏览器标签页 Favicon
    images/                     首页封面与头像原图归档
  index.md                      首页
  writing/
    index.md                    写作总览（自动汇总卡片与分类筛选）
    my-22/                      《一个句号。》（22 岁随笔）
    baoyan-journey/             《保研历程》正文（index.md）与 images/
    bajian-plan-reflection/     《拔尖计划之反思》正文（index.md）与 images/
    <文章-slug>/index.md        新增文章目录（自动进入侧边栏、首页、归档与标签）
  research/
    index.md                    研究方向（3D 重建与后训练）与研究札记汇总
  learning/
    index.md                    学习总览
    multimodal-learning-path/   《多模态初学路径》专题路线
    cs336/index.md              CS336 学习记录
    cs231/index.md              CS231 学习记录
  archive/index.md              按年份自动归档页
  tags/index.md                 交互式主题标签筛选页
  about/index.md                关于页
  license/index.md              文章内容许可（CC BY 4.0）
templates/
  中文文章草稿模板.md            新文章 Frontmatter 与语法速查模板（不参与发布）
  理工男自救指南写作模板.md      专题提纲模板（不参与发布）
.drafts-private/                本地私密草稿与旧示例归档（已被 Git 忽略，不公开）
```

---

## 零摩擦写作流程

以后写新文章**不需要手动修改任何目录、首页、归档或标签文件**：

1. **新建文章目录**（例如 `docs/writing/my-new-note/`），复制 [中文文章草稿模板](templates/中文文章草稿模板.md) 为 `docs/writing/my-new-note/index.md`（若尚在构思、不想公开，可先放在 `.drafts-private/`，或在 Frontmatter 中写 `draft: true`）。
2. **填写顶部信息**：
   ```yaml
   ---
   title: 文章标题
   date: 2026-12-13
   category: 随笔          # 随笔 / 学习反思 / 研究札记
   tags:
     - 标签A
     - 标签B
   summary: 一句话摘要，会自动显示在首页和写作列表卡片里。
   ---
   ```
3. **插入配图（可选）**：图片放进同目录的 `images/`，正文直接写 `![说明](images/pic.png)`。页面中的图片与指向 `.png/.jpg` 的链接都自带点击大图预览。

---

## 本地预览与上线发布

### 1. 本地实时预览

> 如果终端提示找不到 `npm` 或 `git`，先执行一行把本机工具加入当前会话（也可在 Windows 用户环境变量 `Path` 中永久添加 `D:\Toolkits\Nodejs` 和 `D:\Toolkits\Git\cmd`）：
> ```powershell
> $env:PATH = "D:\Toolkits\Nodejs;D:\Toolkits\Git\cmd;$env:PATH"
> ```

在仓库根目录启动开发服务器（修改保存后浏览器自动热更新）：

```powershell
npm run dev
```

检查生产环境静态构建：

```powershell
npm run build
npm run preview
```

### 2. 推送并自动部署到 GitHub Pages

首次启用 GitHub Actions 部署时，在 GitHub 仓库页面打开 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**（只需设置一次）。

之后每次更新只需提交并推送到 `main`：

```powershell
git add -A
git commit -m "新增/更新笔记"
git push origin main
```

GitHub Actions 会自动完成构建并发布到 `https://manymf.github.io/fan-log/`。

---

## 许可协议

原创文章与编辑内容采用 [知识共享署名 4.0 国际许可协议（CC BY 4.0）](docs/license/index.md)，站点配置与代码采用 [MIT 许可](LICENSE)。
