# 授权鉴权 (Authorization) 完整参考

授权不是字段捷径的必选项，仅当你的捷径需要调用需要认证的第三方 API 时才需要。

## 已支持的三方凭证平台

| platform 值 | 说明 |
|---|---|
| `nolibox` | 画宇宙开放平台凭证 |
| `feishu_user` | 飞书用户身份凭证 |
| `baidu` | 百度智能云 |
| `qzoffice` | 轻竹智能 |
| `autodocs` | autodocs |
| `juzi` | 句子秒回 |
| `minimax` | minimax |
| `zhipuAI` | 智谱AI |
| `zhipu_bigmodel` | 智谱大模型 |
| `volcengine` | 火山引擎 |
| `connect_ai` | connect_ai |

> 注意：`platform` 必须从上表中选择，不可随意填写。如需新平台，需向飞书申请。

---

## 授权模式 1：HeaderBearerToken（最常用）

用户输入 API Key，请求时自动在 Header 中带上 `Authorization: Bearer <APIKey>`。

### 代码写法

```typescript
import { AuthorizationType } from '@lark-opdev/block-basekit-server-api';

basekit.addField({
  authorizations: [
    {
      id: 'my_auth',                          // 授权 ID，在 fetch 第三参数引用
      platform: 'baidu',                       // 必须是已支持的平台
      type: AuthorizationType.HeaderBearerToken,
      required: false,                         // false=选填，用户可不填
      instructionsUrl: 'https://example.com',  // 帮助链接
      label: 'API Key 授权',
      icon: { light: '', dark: '' },
    }
  ],
  execute: async (formItemParams, context) => {
    // fetch 第三个参数传入授权 ID
    const res = await context.fetch('https://api.example.com/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'xxx' }),
    }, 'my_auth');  // ← 这里传授权 ID
  },
});
```

### 本地调试 config.json

```json
{
  "authorizations": [
    "用户的测试APIKey"
  ]
}
```

---

## 授权模式 2：Basic

用户输入用户名和密码，请求时在 Header 中带上 `Authorization: Basic <base64(username:password)>`。

### 代码写法

```typescript
{
  id: 'my_auth',
  platform: 'baidu',
  type: AuthorizationType.Basic,
  required: false,
  params: {
    usernamePlaceholder: '请输入用户名',
    passwordPlaceholder: '请输入密码',
  },
  instructionsUrl: 'https://example.com',
  label: '基础认证',
  icon: { light: '', dark: '' },
}
```

### 本地调试 config.json

```json
{
  "authorizations": [
    {
      "username": "test_user",
      "password": "test_pass"
    }
  ]
}
```

---

## 授权模式 3：MultiHeaderToken

用户输入多个 Key，框架自动放入对应的 HTTP Header。

### 代码写法

```typescript
{
  id: 'my_auth',
  platform: 'baidu',
  type: AuthorizationType.MultiHeaderToken,
  required: false,
  params: [
    { key: "api_key", placeholder: "请输入 API Key" },
    { key: "api_secret", placeholder: "请输入 API Secret" },
  ],
  instructionsUrl: 'https://example.com',
  label: '多 Header 认证',
  icon: { light: '', dark: '' },
}
```

服务端收到的 Header 会包含 `api_key: xxx` 和 `api_secret: xxx`。

### 本地调试 config.json

```json
{
  "authorizations": [
    ["AAAAA_KEY", "BBBBB_SECRET"]
  ]
}
```

---

## 授权模式 4：MultiQueryParamToken

用户输入多个 Key，框架自动拼入 URL Query 参数。

### 代码写法

```typescript
{
  id: 'my_auth',
  platform: 'baidu',
  type: AuthorizationType.MultiQueryParamToken,
  required: false,
  params: [
    { key: "id", placeholder: "id" },
    { key: "token", placeholder: "token" },
  ],
}
```

最终请求 URL 会变为 `https://api.example.com?id=xxx&token=xxx`。

### 本地调试 config.json

```json
{
  "authorizations": [
    ["AAAAAA_ID", "BBBBBBB_TOKEN"]
  ]
}
```

---

## 授权模式 5：Custom

由开发者自行在 URL 或 Body 中拼装授权参数（不含 Header）。

### 代码写法

```typescript
{
  id: 'my_auth',
  platform: 'baidu',
  type: AuthorizationType.Custom,
  required: false,
  params: [
    { key: "id", placeholder: "id" },
    { key: "token", placeholder: "token" },
  ],
}
```

在 fetch 中通过 `{{key}}` 占位符引用：

```typescript
const res = await context.fetch(
  'https://api.example.com?id={{id}}&token={{token}}',
  {
    method: 'POST',
    body: '认证信息：id={{id}},token={{token}}'
  },
  'my_auth'
);
```

> 注意：`{{}}` 不可被 URL 编码，否则不会被替换。

### 本地调试 config.json

```json
{
  "authorizations": [
    ["AAAAAA_ID", "BBBBBBB_TOKEN"]
  ]
}
```

---

## 开发阶段的授权调试说明

1. 开发阶段不会显示授权 UI 面板
2. 必须通过项目根目录的 `config.json` 来 mock 授权信息
3. `config.json` 中的 `authorizations` 数组与代码中 `authorizations` 数组的顺序一一对应
4. 如果要测试用户未填写授权的情况，将 `config.json` 中对应值设为空字符串
