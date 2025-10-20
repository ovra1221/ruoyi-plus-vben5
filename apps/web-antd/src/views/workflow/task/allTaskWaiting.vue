<script setup lang="tsx">
import type { RadioChangeEvent } from 'ant-design-vue';

import type { VbenFormProps } from '@vben/common-ui';

import type { ComponentType } from '#/adapter/component';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { markRaw, onMounted, ref } from 'vue';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { DictEnum } from '@vben/constants';

import { RadioGroup } from 'ant-design-vue';
import { isArray } from 'lodash-es';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { categoryTree } from '#/api/workflow/category';
import { pageByAllTaskFinish, pageByAllTaskWait } from '#/api/workflow/task';
import { renderDict } from '#/utils/render';

import { ApprovalPanelDrawerComp, CopyComponent } from '../components';
import { DefaultSlot } from '../components/helper';

const formOptions: VbenFormProps<ComponentType> = {
  commonConfig: {
    labelWidth: 80,
    componentProps: {
      allowClear: true,
    },
  },
  schema: [
    {
      fieldName: 'category',
      component: 'TreeSelect',
      label: '流程分类',
    },
    {
      fieldName: 'flowCode',
      component: 'Input',
      label: '流程编码',
    },
    {
      fieldName: 'createByIds',
      defaultValue: [],
      component: markRaw(DefaultSlot),
      label: '申请人',
      renderComponentContent: (model) => ({
        default: () => (
          <CopyComponent avatarSize={30} v-model:userList={model.createByIds} />
        ),
      }),
    },
  ],
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  // 日期选择格式化
  fieldMappingTime: [
    [
      'createTime',
      ['params[beginTime]', 'params[endTime]'],
      ['YYYY-MM-DD 00:00:00', 'YYYY-MM-DD 23:59:59'],
    ],
  ],
};

onMounted(async () => {
  const tree = await categoryTree();
  tableApi.formApi.updateSchema([
    {
      fieldName: 'category',
      componentProps: {
        fieldNames: { label: 'label', value: 'id' },
        showSearch: true,
        treeData: tree,
        treeDefaultExpandAll: true,
        treeLine: { showLeafIcon: false },
        // 筛选的字段
        treeNodeFilterProp: 'label',
        // 选中后显示在输入框的值
        treeNodeLabelProp: 'label',
      },
    },
  ]);
});

const typeOptions = [
  { label: '运行中', value: 'running' },
  { label: '已完成', value: 'finish' },
] as const;
type OptionValue = (typeof typeOptions)[number]['value'];
let currentTypeApi = pageByAllTaskWait;
const currentType = ref<OptionValue>('running');
async function handleTypeChange(e: RadioChangeEvent) {
  const { value } = e.target;
  switch (value) {
    case 'finish': {
      currentTypeApi = pageByAllTaskFinish;
      break;
    }
    case 'running': {
      currentTypeApi = pageByAllTaskWait;
      break;
    }
  }

  await tableApi.reload();
}

const gridOptions: VxeGridProps = {
  checkboxConfig: {
    // 高亮
    highlight: true,
    // 翻页时保留选中状态
    reserve: true,
  },
  columns: [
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
      field: 'categoryName',
      title: '流程分类',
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
  ],
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        // 转换数据
        if (isArray(formValues.createByIds)) {
          formValues.createByIds = (formValues.createByIds as Array<any>).map(
            (item) => item.userId,
          );
        }

        return await currentTypeApi({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'id',
    isCurrent: true,
  },
  id: 'workflow-task-myself',
  rowClassName: 'cursor-pointer',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
  gridEvents: {
    cellClick: ({ row }) => {
      handleOpen(row);
    },
  },
});

const [ApprovalPanelDrawer, drawerApi] = useVbenDrawer({
  connectedComponent: ApprovalPanelDrawerComp,
});

function handleOpen(row: any) {
  let type = '';
  switch (currentType.value) {
    case 'finish': {
      type = 'readonly';
      break;
    }
    case 'running': {
      type = 'admin';
      break;
    }
  }
  drawerApi.setData({ task: row, type }).open();
}
</script>

<template>
  <Page :auto-content-height="true">
    <BasicTable>
      <template #toolbar-actions>
        <RadioGroup
          v-model:value="currentType"
          :options="typeOptions"
          button-style="solid"
          option-type="button"
          @change="handleTypeChange"
        />
      </template>
    </BasicTable>
    <ApprovalPanelDrawer @reload="() => tableApi.query()" />
  </Page>
</template>
