import { InspectionTask, TaskStatus } from '../types';

const now = Date.now();
const HOUR = 3600000;

function makeTask(
  id: string,
  deviceId: string,
  shift: InspectionTask['shift'],
  deadlineOffset: number,
  status: TaskStatus,
  description: string,
  extra?: Partial<InspectionTask>,
): InspectionTask {
  return {
    id,
    deviceId,
    shift,
    deadline: now + deadlineOffset,
    status,
    description,
    createdAt: now - HOUR * 2,
    alertCount: 0,
    acceptedAlertCount: 0,
    ...extra,
  };
}

export const MOCK_TASKS: Record<string, InspectionTask> = {
  'TASK-00001': makeTask(
    'TASK-00001',
    'SPINDLE-01',
    '夜班',
    -HOUR * 0.5,
    'overdue',
    '主轴温控巡检：核查高速主轴电机运行温度及冷却回路',
    { alertCount: 3 },
  ),
  'TASK-00002': makeTask(
    'TASK-00002',
    'CHILLER-01',
    '夜班',
    HOUR * 1,
    'in_progress',
    '冷却泵压力巡检：确认主冷却循环泵出口压力正常',
    { startedAt: now - HOUR * 0.5 },
  ),
  'TASK-00003': makeTask(
    'TASK-00003',
    'CNC-AXIS-Z',
    '夜班',
    HOUR * 2,
    'pending',
    'Z轴伺服驱动精度校验：执行定位精度与反向间隙检测',
  ),
  'TASK-00004': makeTask(
    'TASK-00004',
    'PWR-MAIN',
    '夜班',
    HOUR * 3,
    'pending',
    '主电源参数巡检：记录电压/电流/功率因数并核对告警日志',
  ),
  'TASK-00005': makeTask(
    'TASK-00005',
    'ROBOT-ARM',
    '中班',
    -HOUR * 1,
    'completed',
    '机械臂关节润滑检查：六轴关节润滑脂补充与密封性确认',
    { startedAt: now - HOUR * 3, completedAt: now - HOUR * 2, alertCount: 1 },
  ),
  'TASK-00006': makeTask(
    'TASK-00006',
    'CONV-OUT',
    '中班',
    -HOUR * 0.5,
    'completed',
    '出料传送带张力校准：皮带张紧度调整与跑偏校正',
    { startedAt: now - HOUR * 2, completedAt: now - HOUR * 1, alertCount: 0, acceptedAt: now - HOUR * 0.5, acceptedAlertCount: 0 },
  ),
};
