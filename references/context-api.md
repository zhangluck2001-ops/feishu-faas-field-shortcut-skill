# context 上下文 API 完整参考

`execute` 函数的第二个参数 `context` 包含运行时上下文信息和工具方法。

## context 属性一览

| 属性 | 类型 | 说明 |
|---|---|---|
| `fetch` | `(url, options, authId?) => Promise<Response>` | 请求外部数据的唯一合法方式 |
| `logID` | `string` | 日志追踪 ID，打日志必须带上 |
| `baseID` | `string` | 多维表格 ID（仅用于区分，无法通过它定位表格） |
| `tableID` | `string` | 数据表中的表格 ID |
| `packID` | `string` | 捷径上线后的唯一标识 |
| `baseSignature` | `string` | 签名数据，可用于服务端验证请求来源 |
| `tenantKey` | `string` | 租户 ID，可用于计费 |
| `timeZone` | `string` | 时区，如 `"Asia/Shanghai"` |
| `baseOwnerID` | `string` | 文档 owner 用户在捷径字段场景下的唯一标识 |

---

## context.fetch 用法

`context.fetch` 是唯一允许的网络请求方式，用法类似 node-fetch。

### GET 请求

```typescript
const query = new URLSearchParams({ foo: 'bar' });
const res = await context.fetch(`https://api.example.com?${query.toString()}`);
const text = await res.text();
```

### POST 请求 JSON

```typescript
const res = await context.fetch('https://api.example.com', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ foo: 'bar' }),
});
const json = await res.json();
```

### 带授权的请求

```typescript
// 第三个参数传入 authorizations 中定义的 id
const res = await context.fetch('https://api.example.com', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ query: 'xxx' }),
}, 'my_auth_id');
```

### 下载飞书附件获取 buffer

```typescript
// 前提：addDomainList 中必须包含 'feishu.cn'
const response = await context.fetch(attachment.tmp_url);
if (!response.ok) {
  throw new Error(`下载失败 ${response.statusText}`);
}
const buffer = await response.buffer();
```

---

## 官方推荐的 fetch 封装函数

从飞书官方模板中提取的标准 fetch 封装，建议所有捷径都使用此封装：

```typescript
const fetch: <T = Object>(...arg: Parameters<typeof context.fetch>) => Promise<T | { code: number, error: any, [p: string]: any }> = async (url, init, authId) => {
  try {
    const res = await context.fetch(url, init, authId);
    // 不要直接 .json()，因为接口返回的可能不是 json 格式，会导致解析错误
    const resText = await res.text();

    // 自动记录请求结果日志
    debugLog({
      [`===fetch res： ${url} 接口返回结果`]: {
        url,
        init,
        authId,
        resText: resText.slice(0, 4000), // 截取部分日志避免日志量过大
      }
    });

    return JSON.parse(resText);
  } catch (e) {
    // 自动记录错误日志
    debugLog({
      [`===fetch error： ${url} 接口返回错误`]: {
        url,
        init,
        authId,
        error: e
      }
    });
    return {
      code: -1,
      error: e
    };
  }
};
```

---

## 官方推荐的 debugLog 函数

```typescript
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

使用方式：
```typescript
// 普通日志
debugLog({ '===1 收到参数': inputData });

// 入口日志（展示完整上下文，方便排错）
debugLog('=====start=====v1', true);
```

---

## 域名白名单注册

```typescript
// 只能调用一次！多次调用会被覆盖
const feishuDm = ['feishu.cn', 'feishucdn.com', 'larksuitecdn.com', 'larksuite.com'];
basekit.addDomainList([...feishuDm, 'api.example.com', 'api.openai.com']);
```

规则：
- 仅填写域名或 IP，不能带协议 (`https://`)、路径 (`/api`) 或端口 (`:8080`)
- 注册主域名后子域名自动生效
- `localhost` 可用于本地调试

---

## 国际化 (i18n)

支持中文 `zh-CN`、英文 `en-US`、日文 `ja-JP`。不匹配时默认使用英文。

```typescript
import { field } from '@lark-opdev/block-basekit-server-api';
const { t } = field;

basekit.addField({
  i18n: {
    messages: {
      'zh-CN': {
        'input_label': '输入参数',
        'result_name': '结果名称',
      },
      'en-US': {
        'input_label': 'Input Parameter',
        'result_name': 'Result Name',
      },
      'ja-JP': {
        'input_label': '入力パラメータ',
        'result_name': '結果名',
      },
    },
  },
  formItems: [
    {
      key: 'input',
      label: t('input_label'),  // 使用 t() 引用国际化 key
      // ...
    }
  ],
  resultType: {
    type: FieldType.Object,
    extra: {
      properties: [
        {
          key: 'name',
          type: FieldType.Text,
          title: t('result_name'),  // 同样使用 t()
        }
      ]
    }
  }
});
```

---

## 字段配置选项

```typescript
basekit.addField({
  options: {
    disableAutoUpdate: true,  // 关闭自动更新（默认 false 开启）
  },
  // ...
});
```
