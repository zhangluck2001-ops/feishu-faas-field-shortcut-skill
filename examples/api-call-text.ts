/**
 * 示例：外部 API 调用 → 返回文本
 * 场景：用户输入文本字段，调用翻译 API，返回翻译后的文本
 * 带有 HeaderBearerToken 授权配置
 */
import { basekit, FieldType, field, FieldComponent, FieldCode, AuthorizationType } from '@lark-opdev/block-basekit-server-api';
const { t } = field;

// 域名白名单 - 只能调用一次，把所有需要的域名都放在这里
basekit.addDomainList(['api.example.com']);

basekit.addField({
  i18n: {
    messages: {
      'zh-CN': {
        'source_text': '原文',
        'target_lang': '目标语言',
      },
      'en-US': {
        'source_text': 'Source Text',
        'target_lang': 'Target Language',
      },
      'ja-JP': {
        'source_text': '原文',
        'target_lang': 'ターゲット言語',
      },
    }
  },

  // 授权配置 - 用户需要提供 API Key
  authorizations: [
    {
      id: 'translate_auth',
      platform: 'baidu',     // 必须是已支持的平台
      type: AuthorizationType.HeaderBearerToken,
      required: true,
      instructionsUrl: 'https://example.com/get-api-key',
      label: '翻译 API Key',
      icon: { light: '', dark: '' },
    }
  ],

  formItems: [
    {
      key: 'sourceText',
      label: t('source_text'),
      component: FieldComponent.FieldSelect,
      props: {
        supportType: [FieldType.Text],
      },
      validator: {
        required: true,
      }
    },
    {
      key: 'targetLang',
      label: t('target_lang'),
      component: FieldComponent.SingleSelect,
      props: {
        options: [
          { label: '英语', value: 'en' },
          { label: '日语', value: 'ja' },
          { label: '韩语', value: 'ko' },
          { label: '法语', value: 'fr' },
        ]
      },
      validator: {
        required: true,
      }
    },
  ],

  // 返回文本类型
  resultType: {
    type: FieldType.Text,
  },

  execute: async (formItemParams, context) => {
    const { sourceText, targetLang } = formItemParams;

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

    try {
      // 从文本字段提取纯文本内容
      // 文本字段的值是一个数组 [{type:'text', text:'内容'}, ...]
      const textContent = Array.isArray(sourceText)
        ? sourceText.map((item: any) => item.text).join('')
        : String(sourceText || '');

      if (!textContent) {
        return {
          code: FieldCode.Success,
          data: '输入文本为空，无法翻译',
        };
      }

      // 获取目标语言
      const lang = targetLang?.value || 'en';

      // 调用翻译 API（第三个参数传授权 ID）
      interface TranslateResponse {
        code: number;
        data: {
          translatedText: string;
        };
        error?: any;
      }

      const res = await fetch<TranslateResponse>('https://api.example.com/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textContent,
          target: lang,
        }),
      }, 'translate_auth');  // ← 授权 ID

      // 检查 API 返回
      if (res.code !== 0 && res.code !== 200) {
        // 业务报错 → 友好返回给用户看
        return {
          code: FieldCode.Success,
          data: `翻译失败: ${res.error || '未知错误'}\nlogid:${context.logID}`,
        };
      }

      return {
        code: FieldCode.Success,
        data: res.data?.translatedText || '翻译结果为空',
      };

    } catch (e) {
      debugLog({ '===999 异常错误': String(e) });
      return { code: FieldCode.Error };
    }
  },
});

export default basekit;
