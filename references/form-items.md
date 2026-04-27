# formItems 表单组件完整参考

formItems 用于定义捷径的 UI 表单，以及接收用户传入的参数。每个 formItem 的通用结构：

```typescript
{
  key: string,                    // execute 函数接收参数的 key 名
  label: string | t('i18n_key'),  // 界面上显示的标签
  component: FieldComponent.XXX,  // 组件类型
  props: { ... },                 // 组件特有属性
  validator: { required: boolean }, // 校验
  tooltips: [                     // 可选：帮助说明
    { type: 'text', content: '说明文案' },
    { type: 'link', text: '链接', link: 'https://...' }
  ]
}
```

---

## 1. Input 组件（文本输入）

用户手动输入文本值。

```typescript
{
  key: 'str',
  label: '请输入文本',
  component: FieldComponent.Input,
  props: {
    placeholder: '输入框提示文字',
  },
}
```

**execute 入参类型**：`string`

```typescript
execute: async (formItemParams, context) => {
  const { str } = formItemParams; // str 是 string 类型
}
```

---

## 2. SingleSelect 组件（下拉单选）

用户从下拉列表中选择一项。

```typescript
{
  key: 'singleSelect',
  label: '选择水果',
  component: FieldComponent.SingleSelect,
  props: {
    placeholder: '请选择',
    options: [
      { label: '苹果', value: 'apple' },
      { label: '香蕉', value: 'banana' },
    ]
  },
}
```

**execute 入参类型**：`{ label: string, value: string }`

```typescript
execute: async (formItemParams, context) => {
  const { singleSelect } = formItemParams;
  // singleSelect.label → '苹果'
  // singleSelect.value → 'apple'
}
```

---

## 3. MultipleSelect 组件（下拉多选）

用户从下拉列表中选择多项。

```typescript
{
  key: 'multipleSelect',
  label: '选择水果',
  component: FieldComponent.MultipleSelect,
  props: {
    placeholder: '请选择',
    options: [
      { label: '苹果', value: 'apple' },
      { label: '香蕉', value: 'banana' },
    ]
  },
}
```

**execute 入参类型**：`{ label: string, value: string }[]`（数组）

```typescript
execute: async (formItemParams, context) => {
  const { multipleSelect } = formItemParams;
  const firstSelect = multipleSelect[0];
  // firstSelect.label → '苹果'
}
```

---

## 4. Radio 组件（单选框）

适合选项少于 5 个时直接展示在表单上。

```typescript
{
  key: 'radio',
  label: '选择水果',
  component: FieldComponent.Radio,
  props: {
    options: [
      { label: '苹果', value: 'apple' },
      { label: '香蕉', value: 'banana' },
    ]
  },
}
```

**execute 入参类型**：`{ label: string, value: string }`（同 SingleSelect）

---

## 5. FieldSelect 组件（字段选择，最常用）

用户从多维表格的已有字段中选择一个作为数据源。这是最核心的组件。

```typescript
{
  key: 'account',
  label: '人民币金额',
  component: FieldComponent.FieldSelect,
  props: {
    supportType: [FieldType.Number],  // 限定可选字段类型
    // mode: 'single',  // 可选，默认单选
  },
  validator: {
    required: true,
  }
}
```

**`supportType` 支持的字段类型**：

| FieldType | 说明 | execute 入参类型 |
|---|---|---|
| `FieldType.Text` | 文本 | `ITextFieldValue[]`（见下方） |
| `FieldType.Number` | 数字 | `number` |
| `FieldType.Url` | 超链接 | `{ link: string, title: string }` |
| `FieldType.SingleSelect` | 单选 | `string` |
| `FieldType.MultiSelect` | 多选 | `string[]` |
| `FieldType.Attachment` | 附件 | `AttachmentFieldValue[]`（见下方） |
| `FieldType.Checkbox` | 复选框 | `boolean` |
| `FieldType.DateTime` | 日期 | `number`（时间戳） |

> **🤖 AI 注意事项**：飞书还有很多其他字段扩展（例如 人员 User、群组 Group、关联记录等）。如果遇到未收录在此表中的复杂字段，其传进来的值通常是 `Array<Object>` 或 `Object`。**请你在写具体业务逻辑前，先在 execute 函数开头写一句 `debugLog({ '入参数据结构': formItemParams });` 然后通过 `npm run dev` 运行确认它的真实结构，不要凭空猜测数据结构。**

### 文本字段的数据结构

```typescript
type TextFieldValue = (ITextValue | IUrlValue | IMentionValue)[]

type ITextValue = {
  type: 'text';
  text: string;
}

type IUrlValue = {
  type: 'url';
  text: string;
  link: string;
}
```

**常用取值方式**：
```typescript
// 获取纯文本内容（推荐）
const textContent = inputData?.map(item => item.text).join('') || '';
```

### 附件字段的数据结构

```typescript
type AttachmentFieldValue = {
  name: string;      // 附件名称
  size: number;      // 附件大小
  type: string;      // MIME 类型
  tmp_url: string;   // 附件的临时下载地址（域名为 feishu.cn）
}
```

**常用取值方式**：
```typescript
// 获取第一个附件
const attachment = attachments?.[0];
const fileUrl = attachment?.tmp_url;
const fileName = attachment?.name;
```

**重要提示**：如果要通过 `context.fetch` 下载飞书附件，必须在 `addDomainList` 中注册飞书域名：
```typescript
basekit.addDomainList(['feishu.cn', 'feishucdn.com', 'larksuitecdn.com', 'larksuite.com', ...其他域名]);
```
