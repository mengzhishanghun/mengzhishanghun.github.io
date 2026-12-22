# 仓库多语言静态构建

构建器只读取本仓库 `src/` 和已获准公开的共享资源，工作站与 VPS 使用同一份来源。Obsidian 是中文编辑入口，只有显式手动导入才读取笔记库；英文与后续语言在仓库中维护、翻译并审核，构建不会翻译或覆盖稿件。

## 运行

在网站仓库根目录执行：

```powershell
npm ci
node src/build/build.mjs --output "临时输出目录"
node src/build/validate-runtime.mjs --output "临时输出目录" --report "运行契约报告.json"
node src/build/build.mjs
node src/build/build.mjs --check
node --test src/build/*.test.mjs src/import/projection.test.mjs
node src/import/test-cases.mjs
```

改内容或样式时先用 `npm run preview`：只读取中文来源，输出到 `dist/preview/`，英文等译文缺失或过期都不影响。确认效果后再同步译文，用普通构建和 `--check` 检查全部语言。预览产物带 `.preview` 标记，发布工具会拒绝。

不指定 `--output` 时生成忽略的 `dist/site/` 完整静态树；服务注册表单独写入 `dist/services/engagement/articles.json`；`--check` 只检查，差异非零时退出码为 1。构建不接受 `--vault`，该选项仅属于手动导入。构建本身不提交、推送或部署；VPS 部署入口见 `src/deploy/`。

已有输出含未登记文件时，普通构建在写入前拒绝，`--check` 将其计为差异；不会自行删除。撤回页面或准备新发布时，使用新的干净输出目录，或先按上一份发布清单精确清理已登记文件。`release-provenance.json` 只在最终绑定源码提交时产生，不能作为普通构建的输入或留下继续复用。

## 语言和翻译

`src/shared/languages.md` 设置 `version: 2`、`primary`、`fallback` 与按显示顺序排列的 `languages`。每项包含 `enabled`、`commonSource`、`sources`；来源映射使用固定内容 ID 和相对 `src/` 的功能路径，移除语言根目录字段。每个已登记实体都需要各启用语言的来源，公共文案也按语言维护。公开 `site-languages.json` 仍是 v1。

`src/shared/i18n/{语言}/000-texts.md` 是该语言元数据与公共文案的唯一来源。`language` 包含 `code`、`label`、`htmlLang`、`searchLanguage`、`browserTags`；`languageLabels` 包含 `group` 和带 `{language}` 的 `switchAria`。浏览器规则使用完整标签或末尾 `-*`，例如 `[en, en-*]`；不同语言不能重叠。新增语言需要全部真实译文、来源映射及公共槽，无需改网站代码，隔离测试的第三语言不进入正式内容。

页面源码直接在对应功能的 `src/<功能>/content/{zh,en}/` 编辑；语言配置按固定内容 ID 映射到这些路径，目录整理不改变 slug 或发布网址。Obsidian 只保留中文作品、案例、博客和文档，手动导入使用本机忽略的 `src/import/000-sync.local`，页面和公共文案不经过导入。

正文与补充稿的 `translationKey` 必须与清单身份一致。译文的 `sourceHash` 绑定对应公开中文快照，`generatedBodyHash` 与 `translationStatus: translated` 记录已审核正文；文本摘要统一 LF，媒体摘要始终按原始二进制字节计算。缺稿、过期、人工正文漂移、身份错误、草稿或越界会在任何发布树写入前拒绝。

博客、作品和案例的公开主题分别由 `src/blog/topics.json`、`src/works/topics.json`、`src/cases/topics.json` 按固定内容身份维护。博客每项指定 1～2 个语义主题 ID，作品支持 1～3 个，案例支持 1～5 个。主题译名保存在各语言公共文案的 `scriptSlots`，键分别为 `blog-topic:<主题ID>`、`work-topic:<主题ID>`、`case-topic:<主题ID>`。`src/build/content-topics.mjs` 共用投影和兼容校验；博客包装保留原配置格式。构建先验证原稿及翻译指纹，再将同一主题投影用于列表 JSON 和卡片标签；不改写导入快照或正文。

新增内容时，需要补齐对应类型的主题映射和各语言的旧公开 `tags` 兼容快照。启用新语言时，需要提供全部主题译名和该语言快照；缺映射、重复主题、缺译名或主题与旧标签同名但内容集合不同，构建会停止。兼容快照保留已有链接的筛选含义，后续维护不得用搜索词替换它。原 `tags`、原 `searchTags`、兼容快照及主题名合并进入搜索；旧 `?tag=` 只按原公开标签的内容集合过滤，未知词显示零结果并可取消。

各列表把已启用语言的主题名按稳定主题 ID 转为当前语言的主题名，支持带标签切换语言。别名仅用于当前类型的新主题；旧细词仍按兼容快照过滤。跨语别名指向多个主题，或与任一语言的旧标签同名但内容集合不同，也会阻止构建。

三类列表的标签筛选均直接显示当前分类的全部主题，窄屏自然换行，不生成“更多／收起”按钮。已选的旧标签或未知词保留取消入口，搜索、筛选和加载更多沿用共用列表交互。

## 作品文档章节

在构建清单登记 `docPage: {work, group, slug, order}` 和 `docGroups[work]`。`work` 使用作品 slug，`group` 使用稳定的分组 ID，`order` 使用正整数。各分组须提供所有启用语言的标题。章节的 `id` 和 `translationKey` 都使用 `doc:<work>:<chapter>`，全局 `slug` 使用 `<work>-<chapter>`。清单中的章节由新版外壳 `src/site/render.mjs` 渲染，`legacyRoutes` 留空；界面文案在 `src/site/ui/<code>.json` 中提供。

章节网址为 `/<locale>/works/<work>/docs/<chapter>/`。调整分组或顺序时，请保留已有章节的 ID 和 slug。旧手册在 `redirect.anchorOverrides[locale]` 中可将旧锚点映射到 `{id, anchor?}`，指向同一语言的章节。指定 `anchor` 时，页内目标必须存在且唯一。

## 媒体与入口

公开正文图片使用稳定 occurrence 标识。每次出现的 `ordinal` 与 `state` 独立验证，只有公开记录携带获准 URL 和二进制摘要；隐藏记录只生成占位，不保留原路径、图片 alt、标题或附件。相同图片另一处已公开也不会改变隐藏 occurrence 的权限。原 CSS、原 `_astro` 和已登记媒体字节不被改写；历史文案脚本与 Pagefind 哈希产物保留以兼容缓存页面。

明确语言正文网址保持其语言。已登记的无语言入口按有效手选、浏览器规则、`fallback` 选择语言；历史明确语言文档入口保留该语言。入口只携带真实目标路由，保留查询参数，并按已验证章节映射转换锚点；未知锚点保留。没有 JavaScript 时保留可点击的默认语言链接，不猜测未登记路径。

对外分享使用已登记的无语言入口，例如 `/works/md-blog-packer/`，由访问者的语言规则选择版本。合并文章后可在 `manifest.redirects` 登记旧 `route` 和目标内容 `id`；可选 `anchorOverrides` 按目标语言保存旧章节 ID 到新章节 ID 的映射，目标必须唯一存在。显式语言旧地址仍保持其语言，通用旧地址继续自动选择语言。

`validate-runtime.mjs` 只读取输出目录，检查实际语言映射、锚点、公开引用、脚本语法、作品顺序和代码框。`validate.mjs --baseline-root <固定快照>` 是旧模板迁移诊断工具，正式旧路由已成为入口页，不再作为当前构建验收。

详情页桌面和手机上的返回按钮使用同一规则：有可信前一页时返回该历史条目，保留原筛选和滚动位置；直接打开详情时，返回目标列表中当前文章所属的公开分类。文章不在目标列表的公开分类中时，进入该列表当前首分类；没有分类时进入列表空态。分类目标由公开分类数据生成，不固定为某个分类 ID。

会话缓存只在目标索引、语言和分类兼容时恢复完整筛选、页码、锚点及滚动状态。未写分类的缓存按当前首分类判断；历史分类查询只有在其实体集合包含当前文章时才兼容。无公开分类成员身份的文章不恢复列表缓存。显式带查询或锚点的返回目标、以及教程返回作品详情等非列表链接，保持原有语义。转载沿用普通返回按钮，不显示额外说明栏。
