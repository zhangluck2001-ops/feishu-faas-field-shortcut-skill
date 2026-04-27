# 沙箱环境约束与开发红线

## 运行环境
- **Node.js 版本**：推荐 14.16.0 或以上（开发环境可兼容更高版本，线上沙箱环境基于 Node.js 14。注：有文档部分标注为 14.21.0，但只要 >= 14.16.0 即可跑通本地构建）
- **单实例规格**：1核 CPU + 1GB 内存
- **运行超时**：15 分钟（无法调整）
- **请求并发数**：不超过 400
- **服务隔离**：按插件+租户维度隔离，支持动态伸缩容，最大 40 个实例

## 禁用依赖库（严格禁止）

以下库无法在飞书 FaaS 沙箱中运行，如果在代码或 `package.json` 中引入将直接导致运行失败：

| 禁用库 | 替代方案 |
|---|---|
| `axios` | 使用 `context.fetch`（注入的 node-fetch） |
| `got` | 使用 `context.fetch` |
| `moment` | 使用原生 `Date` 对象或 `new Date().toISOString()` |
| `crypto` | 使用 `crypto-js`（npm 安装） |
| `bcrypt` | 使用 `crypto-js` |
| `jsdom` | 使用正则或字符串处理 |
| `sharp` | 不支持图片处理，需外部 API |

## 网络白名单规则

所有公网请求必须预先注册域名白名单，规则如下：

```typescript
// ✅ 正确写法 - 只写域名/IP
basekit.addDomainList(['api.example.com']);
basekit.addDomainList(['192.168.1.1']);
basekit.addDomainList(['localhost']);

// ❌ 错误写法 - 带协议
basekit.addDomainList(['https://api.example.com']);

// ❌ 错误写法 - 带路径
basekit.addDomainList(['api.example.com/v1/data']);

// ❌ 错误写法 - 带端口
basekit.addDomainList(['api.example.com:8080']);
```

**关键规则**：
- `addDomainList` 只能调用一次，多次调用后者会覆盖前者
- 注册主域名后，其子域名也会生效（如注册 `example.com` 则 `doc.example.com` 也可访问）
- 不支持访问内网接口
- 如果需要访问飞书附件，需加入飞书附件域名：`['feishu.cn', 'feishucdn.com', 'larksuitecdn.com', 'larksuite.com']`

## 附件限制
- 返回附件数量上限：**5 个**
- 单个附件大小上限：**30MB**（注意：某些文档说10MB，以30MB为准）
- 附件返回格式中 `contentType` 固定为 `"attachment/url"`
- 附件下载地址必须是公共可访问的 URL

## 日志规范

云端日志是所有记录混合输出的，必须带 `context.logID` 以便追踪：

```typescript
// ✅ 官方推荐的 debugLog 函数（直接从模板复制使用）
function debugLog(arg: any, showContext = false) {
  // @ts-ignore
  if (!showContext) {
    console.log(JSON.stringify({ arg, logID: context.logID }), '\n');
    return;
  }
  console.log(JSON.stringify({
    formItemParams,
    context,
    arg
  }), '\n');
}
```

## 错误处理规范

```typescript
// ✅ 业务错误 - 用 Success 返回，将错误信息写在 data 中，用户能在单元格直接看到
return {
  code: FieldCode.Success,
  data: {
    id: Date.now().toString(),
    title: `API调用失败: ${errorMsg}\nlogid:${context.logID}`,
    // ...
  }
};

// ✅ 系统未知错误 - 才用 Error
return {
  code: FieldCode.Error,
};

// ❌ 不要直接 throw Error - 会导致系统默认报错样式，用户无法知道原因
throw new Error('something wrong');
```

## FieldCode 错误码一览

| 值 | 含义 |
|---|---|
| `FieldCode.Success` | 运行成功 |
| `FieldCode.ConfigError` | 配置错误（用户选择的值不合法） |
| `FieldCode.AuthorizationError` | 授权错误 |
| `FieldCode.PayError` | 付费错误 |
| `FieldCode.RateLimit` | 限流 |
| `FieldCode.QuotaExhausted` | 配额耗尽 |
| `FieldCode.InvalidArgument` | 参数错误 |
| `FieldCode.Error` | 通用运行失败 |

## 其他注意事项
- 调试阶段只会处理多维表格中的**第一行**记录
- 每次修改 `formItems` 配置后，需要在调试面板里**重新添加**调试字段
- `npm run start` 启动本地调试服务
- `npm run pack` 打包后可能生成带时间戳的 zip，交付前应确认并整理为 `output/output.zip`
- `addDomainList` 不能写多个调用，否则后者会覆盖前者

## 常见错误排查
- **启动报错 `Error: Cannot find module '@ies/starling_intl'`**：这种一般是因为本地依赖安装不完整或缓存冲突，请执行 `rm -rf node_modules package-lock.json && npm install` 重新完全安装依赖。
- **`npm run start` 报 `listen EPERM 0.0.0.0:8080`**：通常是当前代理沙箱不允许监听端口，不代表代码编译失败。获得用户允许后在非沙箱权限下重跑 `npm run start`。
- **Object 返回编译报 `label` 或 `icon` 缺失**：优先把属性显示名写成 `label`，并在 `resultType.extra` 中补 `icon`。
- **`testField` 报 `FieldContext` 类型不匹配**：这是本地调试脚手架类型问题，可在 `test/index.ts` 中把 `context` 传参写成 `context as any`。
