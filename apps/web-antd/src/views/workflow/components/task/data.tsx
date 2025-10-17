import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { DictEnum } from '@vben/constants';
import { getPopupContainer } from '@vben/utils';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'configName',
    label: '参数名称',
  },
  {
    component: 'Input',
    fieldName: 'configKey',
    label: '参数键名',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.SYS_YES_NO),
    },
    fieldName: 'configType',
    label: '系统内置',
  },
  {
    component: 'RangePicker',
    fieldName: 'createTime',
    label: '创建时间',
  },
];

export const columns: VxeGridProps['columns'] = [
  {
    field: 'id',
    title: 'ID',
  },
  {
    field: 'businessTitle',
    title: '业务标题',
    formatter: ({ cellValue }) => cellValue ?? '-',
  },
  {
    field: 'flowName',
    title: '流程名称',
  },
  {
    field: 'flowCode',
    title: '流程编码',
  },
  {
    field: 'nodeName',
    title: '当前任务',
  },
  {
    field: 'processedByName',
    title: '办理人',
    formatter: ({ cellValue }) => cellValue?.split?.(',') ?? cellValue,
  },
  {
    field: 'flowStatus',
    title: '流程状态',
    slots: {
      default: ({ row }) => {
        return renderDict(row.flowStatus, DictEnum.WF_BUSINESS_STATUS);
      },
    },
  },
  {
    field: 'createTime',
    title: '创建时间',
  },
  // {
  //   field: 'action',
  //   fixed: 'right',
  //   slots: { default: 'action' },
  //   title: '操作',
  //   resizable: false,
  //   width: 'auto',
  // },
];
