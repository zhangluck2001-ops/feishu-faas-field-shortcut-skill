# 第三方 API 可行性门禁

只要字段捷径依赖第三方 API，先做可行性判断，再写代码。不要只因为用户说“我有 API”就默认能做。

## 必须收集的信息

- API 文档地址或接口说明
- 请求 URL、HTTP 方法、请求头、请求体示例
- 鉴权方式：Bearer Token、Basic、多 Header、Query 参数、无鉴权
- 返回示例，包括成功和失败
- API 域名，用于 `basekit.addDomainList`
- 超时、大小、格式、频率限制
- 错误时希望单元格如何显示

## 判断能不能做

可以做的典型情况：

- API 接收文本、数字、JSON 或飞书附件临时 URL
- API 返回 JSON，且能映射到 Text、Number、SingleSelect、MultiSelect、DateTime、Object
- 附件输出场景中，API 返回公网可访问的文件 URL
- API 鉴权能映射到字段捷径支持的授权方式

需要改方案的情况：

- API 只接收内网地址
- API 域名不能加入公网白名单
- API 只返回二进制文件，但没有公网托管 URL
- API 需要不支持的复杂签名，并依赖禁用库
- API 文档缺失，只有一句“调用一下接口”
- API 处理时间可能超过 FaaS 15 分钟限制

## 附件输入检查

飞书附件字段传入的是包含 `tmp_url` 的数组。开发前确认：

- API 是否能直接访问 `tmp_url`
- 是否需要先用 `context.fetch(attachment.tmp_url)` 下载文件
- API 接收 URL、Buffer、Base64 还是 multipart
- 附件数量处理第一个还是多个
- 文件大小是否可能超过接口或 FaaS 限制

如果要下载飞书附件，白名单必须包含：

```ts
['feishu.cn', 'feishucdn.com', 'larksuitecdn.com', 'larksuite.com']
```

## 附件输出检查

字段捷径返回附件时，推荐返回：

```ts
{
  name: 'compressed.jpg',
  content: 'https://example.com/compressed.jpg',
  contentType: 'attachment/url'
}
```

关键判断：`content` 必须是公网可访问 URL。  
如果 API 返回二进制内容，需要额外文件存储服务把它变成 URL，否则不能稳定交付附件输出。

## 图片压缩 API 示例判断

用户需求：入参是附件图片，出参也是附件图片。

开发前必须确认：

- API 是否接收图片 URL，还是要求上传文件内容
- 如果接收 URL，是否能访问飞书附件 `tmp_url`
- 如果要求文件内容，是否支持 `context.fetch` 下载后再上传
- API 是否返回压缩后图片的公网 URL
- API 返回文件名、MIME 类型、压缩比例、错误码的字段是什么
- 是否需要质量、宽度、高度、格式等参数
- API Key 放在 Header、Query 还是 Body

判断结果：

- API 返回公网 URL：可以实现，返回 `FieldType.Attachment`
- API 只返回二进制：需要额外文件托管服务，否则不建议承诺可交付
- API 不能访问飞书附件 URL 且不支持文件上传：当前方案不可行

## 写进需求确认单

API 场景的确认单必须包含：

- API 可行性结论：
- 输入如何传给 API：
- API 如何返回结果：
- 返回结果如何映射到字段捷径：
- 鉴权方式：
- 域名白名单：
- 不可行或有风险的点：
