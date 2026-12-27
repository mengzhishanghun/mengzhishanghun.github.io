---
title: 常见问题
type: doc
slug: mcp-umg-faq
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
  slug: faq
  order: 3
lang: zh
translationKey: doc:mcp-umg:faq
description: MCPUMG 常见问题：连接失败、工具列表不同、控件或属性不存在、单子容器已被占用、预览未就绪、实例令牌失效和 revision 冲突的处理方法。
---

| 现象或提示 | 处理方法 |
|---|---|
| 连接失败，或连到另一个项目 | 检查插件启用状态、工具栏或 LogMCPUMG 中的实际地址与客户端配置。端口可能递增，先核对连接返回的项目、工程文件和引擎版本。 |
| 工具列表与教程不同 | 检查安装版本、连接目标和可选模块。运行中的编辑器不会自动加载更新的插件；更新后需重启目标编辑器。重启不能补齐安装包本身缺失的工具。 |
| 控件或属性不存在 | 用 GetWidgetTree/GetWidgetProperties 读取准确名称、类型和 SlotType，按具体错误处理，不猜字段。 |
| 单子容器已占用 | Button/Border 只能有一个直接子控件。需要多个子项时先决定是否添加面板容器，不直接删除已有内容。 |
| 预检成功但布局仍异常 | dryRun 不执行 Slate 排版；查看截图，真实裁切、文字溢出与命中需在运行页面检查。Unverified 不表示通过。 |
| 临时预览提示蓝图未就绪 | CaptureWidgetPreview/Matrix 要求成功编译且 UpToDate。先在编辑器编译；确认要保存时可用 MZSH_SaveAssets（`CompileBeforeSave:true`）编译并保存。 |
| 找不到运行实例或令牌失效 | 确认目标页面在加载插件的编辑器 PIE/Game 中显示。PIE 重启或控件重建后重新取实例令牌，不用 InstanceIndex 代替要求令牌的写操作。 |
| ComboBox 返回 PopupOpen 或状态冲突 | 核对弹窗、选项和回调条件。弹窗关闭、状态稳定后重新取 Snapshot，新动作使用新 RequestId，不重复触发状态不明的回调。 |
| revision/fingerprint 冲突 | 先重新读取并理解外部变化，再准备新请求。Patch 的 dryRun 改为 false 后还须按新参数重新计算 inputHash。 |
| 事件动作报告部分修改 | 查看图表和编译报告，必要时用编辑器 Undo 撤销本次事务；不要把错误一律当成零修改并直接重复追加。 |
| 保存失败或 Windows Error 32 | 查看 LogSavePackage 与具体文件错误。Error 32 表示共享冲突，可能有其他进程持有文件；先确认持有者与项目，解除占用后精确保存，不直接覆盖文件。 |
| Patch 成功但保存失败 | 保留当前编辑器并核对内存状态，处理具体编译、只读或文件占用问题，再保存。不要用 Save All 或重复 Patch 绕过错误。 |
| Patch 恢复无法确认并阻止保存 | 停止该包的后续修改和保存，保留错误；核对内存与磁盘版本后再选择重载或重启恢复，不换保存方式绕过保护。 |
| 请求超时 | 提示执行前已取消时，可待编辑器恢复空闲后重试；提示已经开始、可能仍完成时，先核对目标状态，避免重复写入。 |
| CommonUI/MVVM 不可用 | 按能力查询区分未安装、未启用、未加载和增强模块缺失。增强模块随插件发布；它只在 UE 5.6–5.9 注册工具，并要求原生 ModelViewViewModel 插件可用。 |
| Trace 尚在清理或被丢弃 | 查询操作的 TraceStatus、文件字节数与清理状态。超限或取消的输出不保留，未确认关闭的文件不作为可用结果。 |
| UE 5.2–5.5 的基础操作被拒绝 | 先确认目标为独立、原生父类且满足依赖检查的蓝图，并按具体错误处理。继承、嵌套组件或高级树 Patch 需要 UE 5.6–5.9；不要通过手动加载或换工具绕过拒绝。见[版本与安全边界](/zh/works/mcp-umg/docs/version-safety/)。 |
| 旧版样式或属性提示资源不可用 | 先导入或在编辑器中加载类型匹配的资源；复合属性文本改用结构化样式。见[属性格式](/zh/works/mcp-umg/docs/editing-saving/)。 |
| UE 5.2–5.5 找不到 Trace 或 MVVM 工具 | 这些工具需要 UE 5.6–5.9。使用前分别查看[Trace 说明](/zh/works/mcp-umg/docs/widget-performance/#性能采样和-trace)和[MVVM 说明](/zh/works/mcp-umg/docs/mvvm/#mvvm)中的使用条件。 |
