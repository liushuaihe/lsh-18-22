import { create } from 'zustand';
import {
  InspectionTask,
  TaskStatus,
  ShiftName,
} from '../types';
import { MOCK_TASKS } from '../data/mockTasks';
import { useMonitorStore } from './useMonitorStore';

interface TaskStore {
  tasks: Record<string, InspectionTask>;

  dispatchTask: (deviceId: string, shift: ShiftName, deadline: number, description: string) => InspectionTask;
  startTask: (taskId: string) => void;
  completeTask: (taskId: string, alertCount: number) => void;
  acceptTask: (taskId: string) => void;
  deleteTask: (taskId: string) => void;
  tickOverdueCheck: () => void;
  getOverdueCount: () => number;
  getPendingCount: () => number;
  getActiveCount: () => number;
  getCompletedCount: () => number;
}

let taskSeq = 1000;

function readDeviceAlertCount(deviceId: string): number {
  try {
    const monState = useMonitorStore.getState();
    return monState.alerts.filter(a => a.deviceId === deviceId && !a.acknowledged).length;
  } catch {
    return 0;
  }
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: { ...MOCK_TASKS },

  dispatchTask: (deviceId, shift, deadline, description) => {
    const now = Date.now();
    const id = `TASK-${String(++taskSeq).padStart(5, '0')}`;
    const task: InspectionTask = {
      id,
      deviceId,
      shift,
      deadline,
      status: 'pending',
      description,
      createdAt: now,
      alertCount: readDeviceAlertCount(deviceId),
      acceptedAlertCount: 0,
    };
    set(prev => ({ tasks: { ...prev.tasks, [id]: task } }));
    return task;
  },

  startTask: (taskId) => {
    set(prev => {
      const t = prev.tasks[taskId];
      if (!t || (t.status !== 'pending' && t.status !== 'overdue')) return prev;
      return {
        tasks: {
          ...prev.tasks,
          [taskId]: {
            ...t,
            status: 'in_progress' as TaskStatus,
            startedAt: Date.now(),
          },
        },
      };
    });
  },

  completeTask: (taskId, alertCount) => {
    set(prev => {
      const t = prev.tasks[taskId];
      if (!t || t.status !== 'in_progress') return prev;
      return {
        tasks: {
          ...prev.tasks,
          [taskId]: {
            ...t,
            status: 'completed' as TaskStatus,
            completedAt: Date.now(),
            alertCount,
          },
        },
      };
    });
  },

  acceptTask: (taskId) => {
    set(prev => {
      const t = prev.tasks[taskId];
      if (!t || t.status !== 'completed') return prev;
      return {
        tasks: {
          ...prev.tasks,
          [taskId]: {
            ...t,
            acceptedAt: Date.now(),
            acceptedAlertCount: t.alertCount,
          },
        },
      };
    });
  },

  deleteTask: (taskId) => {
    set(prev => {
      const rest = { ...prev.tasks };
      delete rest[taskId];
      return { tasks: rest };
    });
  },

  tickOverdueCheck: () => {
    const now = Date.now();
    set(prev => {
      let changed = false;
      const updated = { ...prev.tasks };
      for (const [id, t] of Object.entries(updated)) {
        if ((t.status === 'pending' || t.status === 'in_progress') && t.deadline < now) {
          updated[id] = { ...t, status: 'overdue' as TaskStatus };
          changed = true;
        }
      }
      return changed ? { tasks: updated } : prev;
    });
  },

  getOverdueCount: () => Object.values(get().tasks).filter(t => t.status === 'overdue').length,
  getPendingCount: () => Object.values(get().tasks).filter(t => t.status === 'pending').length,
  getActiveCount: () => Object.values(get().tasks).filter(t => t.status === 'in_progress').length,
  getCompletedCount: () => Object.values(get().tasks).filter(t => t.status === 'completed').length,
}));
