# resultType 返回类型完整参考

resultType 定义了捷径在多维表格中显示的结果字段类型。`execute` 函数返回的 `data` 结构必须与 `resultType` 声明严格一致。

---

## 1. 返回文本 (FieldType.Text)

最简单的返回类型，data 必须是 string。

```typescript
resultType: {
  type: FieldType.Text,
},
execute: async (formItemParams, context) => {
  return {
    code: FieldCode.Success,
    data: '这是返回的文本内容',  // data 必须为 string 或 null
  };
}
```

---

## 2. 返回数字 (FieldType.Number)

data 必须是 number。

```typescript
resultType: {
  type: FieldType.Number,
},
execute: async (formItemParams, context) => {
  return {
    code: FieldCode.Success,
    data: 123.88,  // data 必须为 number 或 null
  };
}
```

---

## 3. 返回单选 (FieldType.SingleSelect)

需要预设选项。data 是选项名称的 string，如果不存在会自动创建。

```typescript
resultType: {
  type: FieldType.SingleSelect,
  extra: {
    options: [
      { name: '预设选项1' },
      { name: '预设选项2' },
    ]
  }
},
execute: async (formItemParams, context) => {
  return {
    code: FieldCode.Success,
    data: '预设选项1',  // data 必须为 string 或 null
  };
}
```

---

## 4. 返回多选 (FieldType.MultiSelect)

与单选类似，data 是 string 数组。

```typescript
resultType: {
  type: FieldType.MultiSelect,
  extra: {
    options: [
      { name: '预设选项1' },
      { name: '预设选项2' },
    ]
  }
},
execute: async (formItemParams, context) => {
  return {
    code: FieldCode.Success,
    data: ['预设选项1', '预设选项2'],  // data 必须为 string[] 或 null
  };
}
```

---

## 5. 返回日期 (FieldType.DateTime)

data 必须是毫秒级时间戳。

```typescript
import { DateFormatter } from '@lark-opdev/block-basekit-server-api';

resultType: {
  type: FieldType.DateTime,
  extra: {
    dateFormat: DateFormatter.DATE_MD_WITH_HYPHEN  // 可选的日期格式
  }
},
execute: async (formItemParams, context) => {
  return {
    code: FieldCode.Success,
    data: 1234567890123,  // data 必须为毫秒级时间戳 (number) 或 null
  };
}
```

---

## 6. 返回 Object（结构化多属性，最复杂）

用于在一个单元格中展示多个属性（如姓名+金额+日期等）。

### 关键规则

1. `properties` 中**必须有一个** `isGroupByKey: true` 的属性，且 type 只能为 `FieldType.Text`，字符串长度 < 128。用于筛选和分组
2. `properties` 中**必须有一个** `primary: true` 的属性（主属性），type 只能为 `FieldType.Text` 或 `FieldType.Number`，不能被隐藏
3. 如果 execute 返回结果中不包含 isGroupByKey 或 primary 属性，则不会更新 object 字段
4. `properties` 里的每个属性的显示名称优先使用 `label`。部分文档示例会写 `title`，但当前官方模板类型定义对 `label` 更稳定
5. `extra.icon` 建议始终提供；当前模板类型定义会把它当成必填项

### 完整示例

```typescript
import { NumberFormatter, DateFormatter } from '@lark-opdev/block-basekit-server-api';

resultType: {
  type: FieldType.Object,
  extra: {
    icon: {
      light: 'https://example.com/icon.svg',  // 主属性图标 URL
    },
    properties: [
      {
        key: 'id',
        isGroupByKey: true,       // 必须有一个！用于筛选和分组
        type: FieldType.Text,
        label: 'id',
        hidden: true,             // 隐藏不展示
      },
      {
        key: 'name',
        type: FieldType.Text,
        label: '名称',
        primary: true,            // 必须有一个！主属性
      },
      {
        key: 'amount',
        type: FieldType.Number,
        label: '金额',
        extra: {
          formatter: NumberFormatter.DIGITAL_ROUNDED_2,
        }
      },
      {
        key: 'date',
        type: FieldType.DateTime,
        label: '日期',
        extra: {
          dateFormat: DateFormatter.DATE_TIME_WITH_HYPHEN,
        }
      },
      {
        key: 'status',
        type: FieldType.SingleSelect,
        label: '状态',
        extra: {
          options: [
            { name: '通过' },
            { name: '未通过' },
          ]
        }
      },
      {
        key: 'tags',
        type: FieldType.MultiSelect,
        label: '标签',
        extra: {
          options: [
            { name: '标签A' },
            { name: '标签B' },
          ]
        }
      },
      {
        key: 'checked',
        type: FieldType.Checkbox,
        label: '已确认',
      },
    ],
  },
},
execute: async (formItemParams, context) => {
  return {
    code: FieldCode.Success,
    data: {
      id: `${Date.now()}`,         // isGroupByKey 字段，必须是 string
      name: '张三',                // primary 字段
      amount: 1234.56,
      date: Date.now(),            // 毫秒时间戳
      status: '通过',              // 单选值
      tags: ['标签A', '标签B'],     // 多选值
      checked: true,
    },
  };
}
```

### Object 属性字段支持的 type

| type | data 返回值类型 |
|---|---|
| `FieldType.Text` | `string` |
| `FieldType.Number` | `number` |
| `FieldType.DateTime` | `number`（毫秒时间戳） |
| `FieldType.SingleSelect` | `string` |
| `FieldType.MultiSelect` | `string[]` |
| `FieldType.Checkbox` | `boolean` |

---

## 7. 返回附件 (FieldType.Attachment)

```typescript
resultType: {
  type: FieldType.Attachment,
},
execute: async (formItemParams, context) => {
  return {
    code: FieldCode.Success,
    data: [
      {
        name: "文件名.png",                    // 必须带文件扩展名
        content: "https://example.com/file.png", // 可公开下载的 URL
        contentType: "attachment/url",           // 固定值！
        // width: 800,   // 可选，图片宽度
        // height: 1200,  // 可选，图片高度
      }
    ],
  };
}
```

**限制**：
- 数量上限：5 个附件
- 单个大小上限：30MB
- `content` 必须是公共可通过 HTTP GET 直接下载的 URL
- `contentType` 固定为 `"attachment/url"`
