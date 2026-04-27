# lark-cli 集成

当用户给了多维表格链接、base token、table id，且本机已配置 `lark-cli`，可以用 CLI 读取真实字段结构和样例记录，减少凭描述猜字段。

## Node 环境隔离原则

`lark-cli` 是字段捷径开发的外部辅助工具，不是字段捷径项目的一部分。字段捷径模板、调试脚手架和 `lark-cli` 可能依赖不同 Node 版本；如果混在同一个 shell/项目目录里安装或切换 Node，容易导致开发出的字段捷径无法安装、无法调试或无法打包。

必须遵守：

- 不要在字段捷径项目目录里执行 `npm install -g lark-cli`、`npm install lark-cli` 或任何会改动项目依赖的 CLI 安装动作。
- 不要因为 `lark-cli` 报 Node 版本问题而修改字段捷径项目的 `.nvmrc`、`package.json`、`package-lock.json`、`node_modules`。
- 运行 `lark-cli` 前后都要确认当前目录和 Node 版本；字段捷径项目仍按官方模板要求运行 `npm install`、`npm run dev`、`npm run pack`。
- `lark-cli` 只负责读取字段、表、样例记录等元数据；把命令输出整理成需求确认单、`formItems` 和 mock 数据后，再回到字段捷径项目继续开发。

推荐流程：

```bash
# 1. 在项目外或一个不会影响项目依赖的 shell 中检查 CLI
pwd
node -v
which lark-cli
lark-cli doctor

# 2. 读取 Base 元数据，只保存命令输出，不改项目依赖
lark-cli base +table-list --base-token <base_token> --as user
lark-cli base +field-list --base-token <base_token> --table-id <table_id> --as user
lark-cli base +record-list --base-token <base_token> --table-id <table_id> --limit 1 --as user

# 3. 回到字段捷径项目目录，用模板自己的 Node/依赖链路调试打包
node -v
npm run dev
npm run pack
```

如果本机存在多个 Node 版本，推荐用 `nvm`、`fnm`、`volta` 或系统 PATH 把 CLI 和项目分开管理。例如：一个终端只运行 `lark-cli`；另一个终端进入字段捷径项目，使用模板兼容的 Node 版本。不要在同一个字段捷径项目里为了兼容 CLI 反复切换 Node 并重装依赖。

## 什么时候使用

- 用户不知道字段类型，只说“就是那个图片字段/客户字段”
- 需要确认附件、单选、多选、日期等字段真实类型
- 需要用真实第一行数据生成 `test/index.ts`
- 需要检查字段名是否精确匹配
- 需要创建测试字段或写入测试记录

## 什么时候不要使用

- 用户没有提供 Base 链接或 token
- 当前 CLI 没有授权，且用户不方便登录
- 需求只需要从零开发模板，不依赖真实表结构
- 发布字段捷径后台表单，CLI 不能代替用户账号提交

## 前置检查

先检查 CLI 和认证状态：

```bash
pwd
node -v
which lark-cli
lark-cli doctor
```

遇到未配置或权限不足时，按 `lark-shared` 规则处理：

- 需要初始化时运行 `lark-cli config init --new`
- 需要用户授权时运行带 scope 的 `lark-cli auth login`
- 不要输出密钥、token、appSecret
- 如果 CLI 的 Node 版本与字段捷径项目不兼容，优先切换到项目外的独立 CLI 运行环境；不要修改字段捷径项目来适配 CLI

## 读取字段结构

优先使用 `lark-cli base +...` 命令，不要直接改走底层 bitable OpenAPI。

常用流程：

```bash
lark-cli base +table-list --base-token <base_token> --as user
lark-cli base +field-list --base-token <base_token> --table-id <table_id> --as user
```

拿到字段结构后，把字段名称、字段类型、字段 ID 写入需求确认单。

## 读取样例记录

用于生成 `test/index.ts`：

```bash
lark-cli base +record-list --base-token <base_token> --table-id <table_id> --limit 1 --as user
```

注意：

- `+record-list` 只取样例，不拿来做聚合分析
- 附件字段可能需要进一步确认真实数据结构
- 不要把用户敏感数据原样写进最终说明，可脱敏

## 能增强字段捷径开发的地方

- 自动确认 `FieldComponent.FieldSelect` 的 `supportType`
- 自动生成更真实的 `test/index.ts`
- 自动发现用户口述和真实字段名不一致的问题
- 自动判断简单需求是否应该改用公式字段
- 辅助创建测试表、测试记录、测试字段

## 不能替代的地方

- 不能替代第三方 API 文档
- 不能替代用户飞书账号最终提交发布表单
- 不能保证字段捷径开发助手网页端全部操作都能用 CLI 完成
- 不能绕过 Base 权限、开发者后台权限或用户授权
