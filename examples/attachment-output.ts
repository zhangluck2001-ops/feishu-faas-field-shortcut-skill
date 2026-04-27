/**
 * 示例：接收文本/URL → 返回附件
 * 来源：飞书官方模板 feat-attachment 分支
 * 场景：用户在文本字段中输入图片 URL，捷径将其转为多维表格的附件字段
 */
import { basekit, FieldType, field, FieldComponent, FieldCode, NumberFormatter, AuthorizationType } from '@lark-opdev/block-basekit-server-api';
const { t } = field;

const feishuDm = ['feishu.cn', 'feishucdn.com', 'larksuitecdn.com', 'larksuite.com'];
// 通过addDomainList添加请求接口的域名，不可写多个addDomainList，否则会被覆盖
basekit.addDomainList([...feishuDm]);

basekit.addField({
  formItems: [
    {
      key: 'url',
      label: '请输入需要转附件的URL',
      component: FieldComponent.FieldSelect,
      props: {
        supportType: [FieldType.Text]
      },
      validator: {
        required: true,
      }
    },
  ],
  // 返回附件类型
  resultType: {
    type: FieldType.Attachment,
  },
  execute: async (formItemParams, context) => {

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
      const { url } = formItemParams;

      // url 是文本字段的值，类型为数组
      // 可能包含 {type:'text', text:'...'} 或 {type:'url', text:'...', link:'...'} 等
      if (Array.isArray(url)) {
        return {
          code: FieldCode.Success,
          // 返回附件数组
          data: (url.map(({ link }: any, index: number) => {
            if (!link) {
              return undefined;
            }
            const name = link.split('/').slice(-1)[0];
            return {
              name: '附件' + index + '_' + name,   // 附件名称（需要带文件扩展名）
              content: link,                         // 可直接下载的公网URL
              contentType: "attachment/url"           // 固定值
            };
          })).filter((v: any) => v)
        };
      }

      debugLog({ '===1 url为空或格式不对': url });
      return { code: FieldCode.Error };

    } catch (error) {
      debugLog({ '===999 未知错误': String(error) });
      return { code: FieldCode.Error };
    }
  },
});
export default basekit;
