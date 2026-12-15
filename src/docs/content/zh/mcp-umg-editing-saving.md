---
title: 编辑与保存
type: doc
slug: mcp-umg-editing-saving
draft: false
sitePublish: true
tags:
  - Unreal Engine
  - MCP
workIds:
  - mcp-umg
docPage:
  work: mcp-umg
  group: reference
  slug: editing-saving
  order: 2
lang: zh
translationKey: doc:mcp-umg:editing-saving
---

示例中的资产、控件和字段须替换为当前工程中的实际名称。JSON 示例是工具参数，不需要手工包装协议请求。

| 名称 | 填写方式与含义 |
|---|---|
| `BlueprintPath` | WBP 资产路径，例如 `/Game/UI/WBP_Menu`；优先沿用查询返回的 Path。 |
| `AssetPath` | 新建或保存的资产位置，包含资产名；新建 WBP 例如 `/Game/UI/WBP_Menu`。 |
| `WidgetName` | 控件树中的唯一名称，例如 StartButton，从 GetWidgetTree 读取。 |
| 控件类 | 使用 SearchWidgetClasses 返回的类名或完整类路径；蓝图生成类通常以 `_C` 结尾。 |
| `Properties` | 普通属性工具使用 UE 文本字符串，例如 `{"RenderOpacity":"0.8","bIsEnabled":"True"}`。 |
| `dryRun` / `bDryRun` | 对应工具的预检开关；大小写和默认值因工具而异，没有该参数的工具会直接执行。 |
| revision / fingerprint | 读取时返回的版本或内容标识，防止覆盖其他操作刚修改的内容，不可自行编造。 |
| 未保存修改 | 创建或编辑已在内存中生效，尚未写入资产文件。 |

1. 先读取控件树和当前属性。支持预检的操作先预检；预检成功只说明符合检查条件，不保证最终布局或业务行为正确。
2. 不要统一添加 dryRun。例如 AddWidget、SetWidgetProperties、AddEventActions 没有预检开关，会直接执行。
3. 设计态编辑通常不自动保存。公共工具 MZSH_SaveAssets 保存指定资产包（WBP 加 `CompileBeforeSave:true` 先编译）；图片和字体也用它保存。ImportUIFont 也可显式使用 bSave=true。
4. 支持撤销的编辑使用 UE 原生 Undo/Redo。撤销内存编辑不会自动恢复已保存的磁盘文件；运行时输入、选择和业务回调不提供资产编辑式的 Undo。
5. 多 WBP 或配套字体包分别保存，部分成功后不会自动恢复已写入的文件。发生错误时先核对结果，不重复整个创建或修改流程。
6. 树、属性和动画详情出现 bHasMore/NextOffset 等分页提示时继续读取；截断、ContextOnly 上下文或不完整结果不能视为全部内容。


## 属性格式和保存

普通 Properties 的数字、布尔与枚举使用字符串，例如 `"0.8"`、`"True"`、`"Visible"`；向量使用 `"(X=10,Y=20)"`，四边间距使用 `"(Left=0,Top=0,Right=0,Bottom=0)"`。结构化 Layout、Style、Theme 和动画 Keys 则按各自 JSON 格式填写，不混用。

UE 文本结构默认只更新提供的成员，`Padding="()"` 不会清零。清零需明确提供四边；`ResetToClassDefault:true` 仅将本次指定字段先恢复为 Widget/Slot 类默认值，再导入文本，不影响其他字段，也不读取父蓝图的实例覆盖值。空 Properties 无效。

布局、导航、属性和样式工具的保存行为见对应章节；MZSH_SaveAssets 只保存 `Assets` 中列出的资产包；`DryRun:true` 只预检不写盘，`AllDirty:true` 保存全部已修改的内容包，不会自动保存关卡。Widget Blueprint 有编译错误、仍有其他注册资产的包，以及不在 `/Game` 或包内含其他资产的图片、字体包会被 UMG 的保存检查拒绝；只读文件、其他人签出、引擎包、瞬态资产同样被拒绝，不会自动签出文件。逐包结果见 `Packages`。


## UE 5.2–5.5 的属性与资源写法

顶层 `FText` 字段按字面字符串赋值，例如 `{"Text":"开始"}`；`LOCTABLE(...)` 等表达式不会解析为本地化引用。包含对象引用或本地化文本的复合 UE 属性文本不受支持，改用结构化 `Style`、`Theme` 等工具。

直接对象属性只接受已加载、就绪且类型匹配的非蓝图对象；结构化样式和主题中的资源引用同样不会自动加载。需要图片或字体时先导入或在编辑器中加载正确资源，再把返回路径用于样式。普通数字、布尔、枚举和不含这些引用的基础结构仍按上文的 UE 文本格式填写。

在旧版，MZSH_SaveAssets 对 Widget Blueprint 仍执行继承和依赖保护（结果为 `Skipped`，原因码 `UnsupportedWidgetBlueprint`）。继承、依赖和冷加载的其他条件见[版本与安全边界](/zh/works/mcp-umg/docs/version-safety/)。
