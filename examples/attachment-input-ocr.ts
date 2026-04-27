/**
 * 示例：接收附件输入 → 调用 OCR API → 返回 Object
 * 来源：飞书官方模板 feat-ocr 分支
 * 场景：用户上传发票图片附件，调用 OCR 接口识别发票信息，返回结构化 Object
 */
import { basekit, FieldType, field, FieldComponent, FieldCode, NumberFormatter, AuthorizationType, DateFormatter } from '@lark-opdev/block-basekit-server-api';
const { t } = field;

const feishuDm = ['feishu.cn', 'feishucdn.com', 'larksuitecdn.com', 'larksuite.com'];
// 通过addDomainList添加请求接口的域名，不可写多个addDomainList，否则会被覆盖
basekit.addDomainList([...feishuDm, 'api.example.com']);

basekit.addField({
  // 定义捷径的i18n语言资源
  i18n: {
    messages: {
      'zh-CN': {
        "param_source_label": "OCR 发票来源",
        "res_title_label": "发票抬头",
        "res_number_label": "发票票号",
        "res_date_label": "开票日期",
        "res_amount_label": "合计金额",
        "res_tax_label": "合计税额",
        "res_person_label": "收款人",
      },
      'en-US': {},
      'ja-JP': {},
    }
  },
  // 定义捷径的入参 - 接收附件字段
  formItems: [
    {
      key: 'attachments',
      label: t('param_source_label'),
      component: FieldComponent.FieldSelect,
      props: {
        supportType: [FieldType.Attachment],  // 限定只能选附件字段
      },
      validator: {
        required: true,
      }
    },
  ],
  // 定义捷径的返回结果类型 - Object 结构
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
          key: 'title',
          type: FieldType.Text,
          label: t('res_title_label'),
        },
        {
          key: 'number',
          type: FieldType.Number,
          label: t('res_number_label'),
          primary: true,
          extra: {
            formatter: NumberFormatter.INTEGER,
          }
        },
        {
          key: 'date',
          type: FieldType.DateTime,
          label: t('res_date_label'),
          extra: {
            dateFormat: DateFormatter.DATE_TIME_WITH_HYPHEN
          }
        },
        {
          key: 'amount',
          type: FieldType.Number,
          label: t('res_amount_label'),
          extra: {
            formatter: NumberFormatter.DIGITAL_ROUNDED_2,
          }
        },
        {
          key: 'tax',
          type: FieldType.Number,
          label: t('res_tax_label'),
          extra: {
            formatter: NumberFormatter.DIGITAL_ROUNDED_2,
          }
        },
        {
          key: 'person',
          type: FieldType.Text,
          label: t('res_person_label'),
        },
      ],
    },
  },
  execute: async (formItemParams, context) => {
    const { attachments } = formItemParams;

    function debugLog(arg: any, showContext = false) {
      // @ts-ignore
      if (!showContext) {
        console.log(JSON.stringify({ arg, logID: context.logID }), '\n');
        return;
      }
      console.log(JSON.stringify({ formItemParams, context, arg }), '\n');
    }

    debugLog('=====start=====v1', true);

    const fetch: <T = Object>(...arg: Parameters<typeof context.fetch>) => Promise<T | { code: number, error: any, [p: string]: any }> = async (url, init, authId) => {
      try {
        const res = await context.fetch(url, init, authId);
        const resText = await res.text();
        debugLog({
          [`===fetch res： ${url} 接口返回结果`]: {
            url, init, authId,
            resText: resText.slice(0, 4000),
          }
        });
        return JSON.parse(resText);
      } catch (e) {
        debugLog({
          [`===fetch error： ${url} 接口返回错误`]: { url, init, authId, error: e }
        });
        return { code: -1, error: e };
      }
    };

    interface IResponse {
      code: number;
      data: {
        title?: string;
        number?: string | number;
        date?: string | number;
        amount?: number;
        tax?: number;
        person?: string;
      };
      error?: any;
    }

    try {
      // 1. 调用 OCR 接口，传递附件临时 URL
      const res = await fetch<IResponse>('https://api.example.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: attachments?.[0]?.tmp_url || '',  // 传递附件的临时URL给OCR服务
        })
      });

      // 2. 处理API响应
      if (res.code !== 0) {
        const errorMsg = res.error?.message || res.error || 'OCR服务调用失败';
        debugLog({ '===API错误': errorMsg });
        // 业务错误 → 友好返回
        return {
          code: FieldCode.Success,
          data: {
            id: Date.now().toString(),
            title: `OCR处理失败: ${String(errorMsg)}\nlogid:${context.logID}`,
            number: 0,
            date: Date.now(),
            amount: 0,
            tax: 0,
            person: '-',
          },
        };
      }

      // 3. 提取并格式化OCR识别结果
      const ocrData = (res as IResponse).data || {};
      return {
        code: FieldCode.Success,
        data: {
          id: Date.now().toString(),
          title: ocrData.title || '未识别到发票抬头',
          number: ocrData.number || 0,
          date: ocrData.date || Date.now(),
          amount: typeof ocrData.amount === 'number' ? ocrData.amount : 0,
          tax: typeof ocrData.tax === 'number' ? ocrData.tax : 0,
          person: ocrData.person || '-',
        },
      };
    } catch (e) {
      debugLog({ '===999 未知错误': String(e) });
      return { code: FieldCode.Error };
    }
  },
});
export default basekit;
