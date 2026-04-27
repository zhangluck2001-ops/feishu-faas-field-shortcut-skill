# 飞书多维表格 FaaS 字段捷径开发 Skill

这是一个面向 Codex、OpenClaw、Claude Code、Cursor 等 AI 编程代理的飞书多维表格 FaaS 字段捷径开发 Skill。

它的目标不是只回答“怎么写字段捷径”，而是帮助用户从模糊业务需求出发，完成需求澄清、方案判断、代码开发、本地调试、打包交付，并生成字段捷径提交材料。

## 核心能力

- 引导普通用户描述字段捷径需求，包括入参字段、字段类型、样例数据、业务效果和返回类型。
- 判断需求是否适合 FaaS，简单公式场景会建议优先使用公式版字段捷径。
- 基于飞书官方 `field-demo` 模板开发字段捷径。
- 支持文本、数字、单选、多选、日期、Object、附件等常见输入输出形态。
- 支持第三方 API 可行性判断，包括鉴权、域名白名单、返回结构、附件输入输出限制。
- 支持附件类场景，例如 OCR、图片压缩、附件 URL 转附件字段。
- 支持通过隔离运行的 `lark-cli` 读取真实多维表格字段结构和样例记录，减少字段类型猜测，同时避免 CLI 的 Node 版本污染字段捷径项目。
- 支持本地调试、修复 TypeScript/CLI 常见错误、执行 `npm run pack` 并检查 zip。
- 支持在成功交付后，把已跑通、已脱敏、可泛化的实现抽象为新的 `examples/` 示例，帮助 Skill 持续更新。
- 交付时生成字段捷径提交链接、插件名称和插件介绍。

## 适用场景

- 从文本字段提取手机号、邮箱、订单号等信息。
- 根据金额、日期、标签等字段自动生成分类、优先级或风险标签。
- 调用第三方 API 做翻译、摘要、分类、OCR、图片压缩。
- 读取附件字段并返回结构化 Object 或附件字段。
- 将 Excel 附件解析、清洗后同步到目标多维表格。
- 为公司内部高频字段捷径需求沉淀可复用开发流程。

## 不适用场景

- 只做简单字段拼接、基础计算、日期加减时，公式版通常更轻。
- 第三方 API 没有文档、没有请求示例、没有返回示例时，无法稳定交付。
- API 只返回二进制文件且没有公网可访问 URL 时，不适合直接做附件输出。
- 需要访问内网服务时，FaaS 域名白名单无法解决连通性。
- 需要安装 FaaS 沙箱不兼容依赖，例如 `axios`、`got`、`moment`、`crypto`、`sharp`、`jsdom`。
- 需要用户登录飞书后台提交发布表单时，Skill 可以生成材料和链接，但不能替代用户账号授权。

## 目录结构

```text
.
├── SKILL.md
├── agents/
│   └── openai.yaml
├── examples/
│   ├── api-call-object.ts
│   ├── api-call-text.ts
│   ├── attachment-input-ocr.ts
│   ├── attachment-output.ts
│   └── data-transform.ts
└── references/
    ├── api-feasibility.md
    ├── authorization.md
    ├── constraints.md
    ├── context-api.md
    ├── debug-and-delivery.md
    ├── example-promotion.md
    ├── form-items.md
    ├── lark-cli-integration.md
    ├── requirement-intake.md
    ├── result-types.md
    └── use-cases.md
```

## 使用方式

把整个目录导入支持 Skill 的 AI 编程工具后，向代理描述你的字段捷径需求即可。

推荐起手提示：

```text
我想开发一个飞书多维表格 FaaS 字段捷径。请先帮我梳理需求，再开发、调试、打包，并生成提交表单所需的插件名称和插件介绍。
```

如果用户只知道业务目标，不知道技术细节，Skill 会先引导补齐：

- 入参字段是什么
- 入参字段类型是什么
- 数据样例是什么
- 想实现什么效果
- 返回字段类型是什么
- 是否需要调用第三方 API
- API 文档、鉴权和返回示例是什么
- 错误时单元格如何展示

## lark-cli 与 Node 版本

`lark-cli` 只应作为外部辅助命令使用，用来读取 Base 表、字段和样例记录。不要把它安装到字段捷径项目里，也不要为了运行 `lark-cli` 修改字段捷径模板的 Node 版本或依赖文件。

推荐做法是把 CLI 和项目分开：

- CLI 终端：运行 `lark-cli doctor`、`lark-cli base +field-list` 等命令，获取真实字段结构。
- 项目终端：进入字段捷径项目，使用官方模板兼容的 Node 环境运行 `npm install`、`npm run dev`、`npm run pack`。

这样 `lark-cli` 的 Node 要求即使和字段捷径模板不同，也不会影响最终 FaaS 产物。

## example 自我更新机制

字段捷径开发完成后，Skill 会判断本次实现是否适合沉淀为新的 `examples/`。这个动作有严格门槛：必须已经跑通 `npm run dev`、成功 `npm run pack`、检查过 zip 结构，并完成脱敏与泛化。

不允许把未验证、只编译通过、依赖真实用户数据或私有 API 的代码加入 examples。只有能代表一类通用场景、且可复现的成功实现，才会被抽象为示例。

## 字段捷径提交链接

开发完成后，可使用以下表单提交字段捷径：

```text
https://feishu.feishu.cn/share/base/form/shrcnwTXnFVAbMPOSeaOFwIAnbf
```

Skill 会基于用户需求生成：

- 插件名称
- 插件介绍
- 上传包路径
- 使用说明

## 推荐公开仓库名称

```text
feishu-faas-field-shortcut-skill
```

## 许可证

如公司或团队没有特殊要求，可以在 GitHub 创建仓库时选择 `MIT License`。如果涉及内部资料或飞书内部文档内容，请先确认是否允许公开。
