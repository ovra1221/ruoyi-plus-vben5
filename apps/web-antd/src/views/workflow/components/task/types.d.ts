import type { ApprovalType } from '../type';

import type { PageResult } from '#/api/common';
import type { TaskInfo } from '#/api/workflow/task/model';

export {};

export interface TaskPageProps {
  /**
   * 表格显示的标题
   */
  tableTitle?: string;
  /**
   * 类型
   */
  type: ApprovalType;
  listApi: (params?: any) => Promise<PageResult<TaskInfo>>;
}
