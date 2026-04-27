# 成功案例沉淀为 example

这个文件用于字段捷径开发完成后，判断是否可以把本次实现抽象成 `examples/` 中的新示例。目标是让 skill 从真实成功案例中变强，但不能把跑不通、不可复现或含敏感信息的代码沉淀进去。

## 允许沉淀的前提

只有同时满足以下条件，才允许新增或更新 example：

- 本次字段捷径项目已经执行过 `npm run dev`，并且目标逻辑返回 `FieldCode.Success` 或符合需求的错误结果。
- 已执行 `npm run pack`，并且压缩包可用 `unzip -l` 读取，包含 `build/index.js`、`config.json`、`meta.json`、`package.json`。
- 如果依赖网页端调试助手或真实飞书环境，必须明确记录已成功完成的调试方式；只跑过编译但没有跑通业务逻辑，不允许沉淀。
- 示例代码不含用户真实 token、密钥、手机号、邮箱、客户名、表格 token、table id、record id、附件临时 URL 等敏感信息。
- 示例代码已经从一次性业务名中抽象出来，能代表一类场景，而不是只服务某个用户的专用流程。
- 示例不依赖内网、私有 API、短期临时 URL 或当前用户账号权限；需要外部 API 时，必须用占位域名、占位密钥和清楚的授权/白名单写法。

## 一票否决

出现任一情况，不能沉淀 example：

- `npm run dev` 没跑，或运行失败后未修复。
- 只做了类型编译，没有验证 `execute` 输入输出。
- 为了跑通项目改过模板依赖但原因不清楚。
- 代码依赖本机绝对路径、用户登录态、真实 Base 数据或不可公开的 API。
- 示例中包含真实业务数据，且无法可靠脱敏。
- 场景过窄，无法给下一个类似需求复用。
- 只是失败排查过程，不是稳定实现模式。

## 抽象方式

沉淀时只保留可复用模式：

- 文件名使用场景名，例如 `examples/text-classification.ts`、`examples/attachment-parse-object.ts`。
- 顶部注释写清楚：场景、输入字段、输出类型、是否需要外部 API、验证方式。
- 保留完整 `basekit.addField()`、`formItems`、`resultType`、`execute` 结构。
- 删除项目私有配置、真实字段名、真实数据和一次性日志。
- 把业务常量改成中性示例，例如 `客户留言` 可以改为 `输入文本`，真实分类标签改为通用标签。
- 如果示例依赖 mock 数据，在注释中写出最小 mock 结构；不要把大型测试数据放进 example。

## 验证清单

新增或更新 example 前，必须留下可复查的验证结论：

```text
Example 候选：
来源项目：
抽象场景：
验证命令：
- npm run dev: 通过/不通过
- npm run pack: 通过/不通过
- unzip -l output/output.zip: 通过/不通过
脱敏检查：通过/不通过
是否依赖私有 API/真实账号：否/是
结论：允许沉淀/不允许沉淀
```

如果结论不是“允许沉淀”，只能在交付说明里记录“本次不沉淀 example 的原因”，不要写入 `examples/`。

## 更新压缩包

如果当前工作是在维护这个 skill 本身，且已经新增或更新了 `examples/` 或 `references/`，最后同步更新 skill 压缩包：

```bash
zip -r feishu-faas-field-shortcut-skill.zip SKILL.md README.md agents examples references certification-submission.md
unzip -l feishu-faas-field-shortcut-skill.zip
```
