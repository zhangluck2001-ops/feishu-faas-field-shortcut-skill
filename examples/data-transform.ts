/**
 * 示例：纯数据处理 → 返回文本
 * 场景：从文本字段中用正则提取手机号，无需网络请求
 * 没有 addDomainList、没有 authorizations、没有 config.json
 */
import { basekit, FieldType, field, FieldComponent, FieldCode } from '@lark-opdev/block-basekit-server-api';
const { t } = field;

// 即使不需要网络请求，也可以保留一个空的 addDomainList 避免误删，以后如果要加网络请求可以直接在这里填域名
basekit.addDomainList([]);

basekit.addField({
  i18n: {
    messages: {
      'zh-CN': {
        'input_text': '待提取文本',
      },
      'en-US': {
        'input_text': 'Text to Extract',
      },
      'ja-JP': {
        'input_text': '抽出するテキスト',
      },
    }
  },

  formItems: [
    {
      key: 'inputText',
      label: t('input_text'),
      component: FieldComponent.FieldSelect,
      props: {
        supportType: [FieldType.Text],
      },
      validator: {
        required: true,
      }
    },
  ],

  // 返回提取到的手机号文本
  resultType: {
    type: FieldType.Text,
  },

  execute: async (formItemParams, context) => {
    const { inputText } = formItemParams;

    function debugLog(arg: any, showContext = false) {
      // @ts-ignore
      if (!showContext) {
        console.log(JSON.stringify({ arg, logID: context.logID }), '\n');
        return;
      }
      console.log(JSON.stringify({ formItemParams, context, arg }), '\n');
    }

    debugLog('=====start=====v1', true);

    try {
      // 从文本字段数组中提取纯文本
      // FieldType.Text 的值是数组：[{type:'text', text:'...'}, {type:'url', text:'...', link:'...'}]
      const textContent = Array.isArray(inputText)
        ? inputText.map((item: any) => item.text).join('')
        : String(inputText || '');

      debugLog({ '===1 提取到的原始文本': textContent });

      if (!textContent) {
        return {
          code: FieldCode.Success,
          data: '输入文本为空',
        };
      }

      // 用正则提取手机号（中国大陆手机号）
      const phoneRegex = /1[3-9]\d{9}/g;
      const phones = textContent.match(phoneRegex);

      if (!phones || phones.length === 0) {
        return {
          code: FieldCode.Success,
          data: '未找到手机号',
        };
      }

      // 去重
      const uniquePhones = [...new Set(phones)];

      debugLog({ '===2 提取到的手机号': uniquePhones });

      return {
        code: FieldCode.Success,
        data: uniquePhones.join(', '),
      };

    } catch (e) {
      debugLog({ '===999 异常错误': String(e) });
      return { code: FieldCode.Error };
    }
  },
});

export default basekit;
