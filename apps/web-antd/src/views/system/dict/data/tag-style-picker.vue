<script setup lang="ts">
import type { RadioChangeEvent } from 'ant-design-vue';

import { computed, ref } from 'vue';

import { usePreferences } from '@vben/preferences';

import { RadioGroup, Select } from 'ant-design-vue';
import { ColorPicker } from 'vue-accessible-color-picker';

import { tagSelectOptions } from '#/components/dict';



/**
 * 需要禁止透传
 * 不禁止会有奇怪的bug 会绑定到selectType上
 * TODO: 未知原因 有待研究
 */
defineOptions({ inheritAttrs: false });

defineEmits<{ deselect: [] }>();

const options = [
  { label: '默认颜色', value: 'default' },
  { label: '自定义颜色', value: 'custom' },
] as const;

/**
 * 主要是加了const报错
 */
const computedOptions = computed(
  () => options as unknown as { label: string; value: string }[],
);

type SelectType = (typeof options)[number]['value'];

const selectType = defineModel<SelectType>('selectType', {
  default: 'default',
});

/**
 * color必须为hex颜色或者undefined
 */
const color = defineModel<string | undefined>('value', {
  default: undefined,
});

function handleSelectTypeChange(e: RadioChangeEvent) {
  // 必须给默认hex颜色 不能为空字符串
  color.value = e.target.value === 'custom' ? '#1677ff' : undefined;
}

function handleColorChange(event: any) {
  if (event && event.colors && event.colors.hex) {
    color.value = event.colors.hex;
  }
}

const { isDark } = usePreferences();
const theme = computed(() => {
  return isDark.value ? 'black' : 'white';
});

const popoverVisible = ref(false);
</script>

<template>
  <div class="flex flex-1 items-center gap-[6px]">
    <RadioGroup
      v-model:value="selectType"
      :options="computedOptions"
      button-style="solid"
      option-type="button"
      @change="handleSelectTypeChange"
    />
    <Select
      v-if="selectType === 'default'"
      v-model:value="color"
      :allow-clear="true"
      :options="tagSelectOptions()"
      class="flex-1"
      placeholder="请选择标签样式"
      @deselect="$emit('deselect')"
    />
    <Popover
      v-if="selectType === 'custom'"
      v-model:open="popoverVisible"
      trigger="click"
      placement="bottom"
    >
      <template #content>
        <ColorPicker
          :color="color"
          @color-change="handleColorChange"
          :theme="theme"
          format="hex"
        />
      </template>
      <div
        class="h-8 w-8 cursor-pointer rounded border"
        :style="{ backgroundColor: color || '#1677ff' }"
      ></div>
    </Popover>
  </div>
</template>
<style>
@import url('vue-accessible-color-picker/styles');
</style>
