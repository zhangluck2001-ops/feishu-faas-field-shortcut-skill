# 调试与交付清单

这个文件记录真实开发中容易卡住用户的地方。目标是让代理自己修掉这些问题，而不是把命令和报错丢给用户。

## 必跑命令

完整交付时至少执行：

```bash
npm run dev
npm run pack
unzip -l output/output.zip
```

如果开发结果准备沉淀为 `examples/`，这些命令必须全部成功；只通过类型检查或只生成 zip，都不能作为 example 来源。

需要飞书网页端调试时，再执行：

```bash
npm run start
```

`npm run start` 正常现象是编译成功并启动端口 `8080`。如果在沙箱环境里报 `listen EPERM 0.0.0.0:8080`，通常是本地权限限制，不一定是项目代码问题；在用户允许后用非沙箱权限重跑。

## test/index.ts 的本地 mock

`npm run dev` 依赖 `test/index.ts`。代理需要根据用户需求写一条最小真实样例，不要让用户自己构造。

如果遇到 `createFieldContext()` 返回值和 `testField()` 参数的 TypeScript 类型不匹配，可以在测试文件里使用：

```ts
testField(mockParams, context as any);
```

这是调试脚手架的类型兼容问题，不影响字段捷径线上运行代码。

## Object 返回的稳定写法

当前官方模板的类型定义对 Object 返回比较严格：

- `extra.icon` 建议始终提供
- 属性显示名默认写 `label`
- `isGroupByKey` 必须存在，且是 `FieldType.Text`
- `primary` 必须存在，且是 `FieldType.Text` 或 `FieldType.Number`
- `execute` 返回数据必须同时包含 `isGroupByKey` 和 `primary` 对应字段

推荐片段：

```ts
resultType: {
  type: FieldType.Object,
  extra: {
    icon: {
      light: 'https://lf3-static.bytednsdoc.com/obj/eden-cn/eqgeh7upeubqnulog/chatbot.svg',
    },
    properties: [
      {
        key: 'id',
        isGroupByKey: true,
        type: FieldType.Text,
        label: 'id',
        hidden: true,
      },
      {
        key: 'summary',
        type: FieldType.Text,
        label: '摘要',
        primary: true,
      },
    ],
  },
}
```

## 打包产物

`npm run pack` 有时生成 `output/output_日期.zip`，不一定直接叫 `output/output.zip`。

交付前应：

1. 找到 `output/` 下最新 zip
2. 确认压缩包可读取
3. 复制或重命名为 `output/output.zip`
4. 用 `unzip -l output/output.zip` 检查内容

压缩包里至少应有：

- `build/index.js`
- `config.json`
- `meta.json`
- `package.json`

## 用户不会调试时的交付方式

不要让用户理解 TypeScript、CLI 或日志。代理应直接完成：

- 根据需求写 `test/index.ts`
- 跑 `npm run dev`
- 修编译错误和运行错误
- 跑 `npm run pack`
- 检查 zip
- 告诉用户最终 zip 的绝对路径和上传位置

只有飞书网页端“字段捷径调试助手”的人工点击步骤，可能需要用户登录态；如果当前环境能控制浏览器，就继续协助打开和操作。

## example 沉淀门禁

完整交付后可以考虑把成功实现抽象成 `examples/`，但必须先读 `references/example-promotion.md` 并满足全部门槛。

最低要求：

- `npm run dev` 已真实跑通业务逻辑，不只是编译通过
- `npm run pack` 已成功
- `unzip -l output/output.zip` 已确认产物结构
- 已删除真实 token、密钥、Base 标识、客户数据、临时附件 URL
- 示例能代表一类通用场景

不满足时，不要更新 `examples/`；在交付说明里写清楚本次不沉淀的原因即可。

## 提交表单材料

开发完成后，除了 zip，还要给用户提交入口和可填写文案。

提交链接：

```text
https://feishu.feishu.cn/share/base/form/shrcnwTXnFVAbMPOSeaOFwIAnbf
```

基于需求生成：

- 插件名称：短、可搜索、能说明功能，例如“图片压缩助手”“发票识别填充”“客户反馈分类”
- 插件介绍：说明输入、处理逻辑、输出结果、是否需要第三方 API 授权

不要编造用户没有提供的公司、联系人、手机号、邮箱。
