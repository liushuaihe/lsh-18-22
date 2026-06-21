import React, { useState } from 'react';
import { InspectionTask, TASK_STATUS_COLORS, TASK_STATUS_LABELS } from '../../types';
import { useMonitorStore } from '../../store/useMonitorStore';
import { useTaskStore } from '../../store/useTaskStore';
import {
  Clock, AlertTriangle, CheckCircle2, Play, ShieldCheck,
  Trash2, Bell, BellOff, ChevronRight,
} from 'lucide-react';

interface Props {
  task: InspectionTask;
  onAccept: (task: InspectionTask) => void;
}

function formatDeadline(ts: number): string {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function formatDuration(ms: number): string {
  const mins = Math.floor(ms / 60000);
  if (mins < 60) return `${mins}分钟`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}时${m}分`;
}

function timeRemaining(deadline: number): string {
  const diff = deadline - Date.now();
  if (diff <= 0) return '已逾期';
  return formatDuration(diff);
}

export const TaskCard: React.FC<Props> = ({ task, onAccept }) => {
  const [expanded, setExpanded] = useState(false);
  const colors = TASK_STATUS_COLORS[task.status];
  const devices = useMonitorStore(s => s.devices);
  const device = devices[task.deviceId];
  const startTask = useTaskStore(s => s.startTask);
  const completeTask = useTaskStore(s => s.completeTask);
  const deleteTask = useTaskStore(s => s.deleteTask);
  const alerts = useMonitorStore(s => s.alerts);
  const acknowledgeAlert = useMonitorStore(s => s.acknowledgeAlert);

  const deviceAlerts = alerts.filter(a => a.deviceId === task.deviceId && !a.acknowledged);
  const isOverdue = task.status === 'overdue';
  const isPending = task.status === 'pending';
  const isInProgress = task.status === 'in_progress';
  const isCompleted = task.status === 'completed';

  const handleStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    startTask(task.id);
  };

  const handleComplete = (e: React.MouseEvent) => {
    e.stopPropagation();
    const currentAlertCount = alerts.filter(a => a.deviceId === task.deviceId && !a.acknowledged).length;
    completeTask(task.id, currentAlertCount);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteTask(task.id);
  };

  const handleAccept = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAccept(task);
  };

  const handleAcknowledgeAlerts = (e: React.MouseEvent) => {
    e.stopPropagation();
    deviceAlerts.forEach(a => acknowledgeAlert(a.id));
  };

  return (
    <div
      className={`relative rounded-lg border ${colors.border} ${colors.bg} p-3 transition-all
        hover:brightness-110 cursor-pointer group
        ${isOverdue ? 'shadow-neon-red animate-pulse-led' : ''}
        ${isInProgress ? 'shadow-neon-cyan' : ''}
      `}
      onClick={() => setExpanded(!expanded)}
    >
      {isOverdue && (
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-rose-500 to-transparent" />
      )}

      <div className="flex items-start gap-2">
        <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${colors.dot}`} />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${colors.badge}`}>
              {TASK_STATUS_LABELS[task.status]}
            </span>
            <span className="text-[10px] font-mono text-cyber-cyan/70">
              {task.id}
            </span>
            <span className="text-[10px] font-mono text-slate-500">
              {task.shift}
            </span>
            {device && (
              <span className="text-[10px] font-mono text-cyber-grey truncate">
                {device.name}
              </span>
            )}
          </div>

          <div className="text-xs text-slate-200 leading-snug line-clamp-2 mb-1.5">
            {task.description}
          </div>

          <div className="flex items-center gap-3 text-[10px] font-mono text-slate-400">
            <span className="flex items-center gap-1">
              <Clock size={10} />
              截止 {formatDeadline(task.deadline)}
            </span>
            {(isPending || isInProgress || isOverdue) && (
              <span className={isOverdue ? 'text-rose-400 font-bold' : 'text-slate-400'}>
                {timeRemaining(task.deadline)}
              </span>
            )}
            {task.alertCount > 0 && (
              <span className="flex items-center gap-1 text-amber-400">
                <AlertTriangle size={10} />
                {task.alertCount}告警
              </span>
            )}
          </div>
        </div>

        <ChevronRight
          size={14}
          className={`text-slate-500 mt-1 transition-transform flex-shrink-0
            ${expanded ? 'rotate-90' : ''}
          `}
        />
      </div>

      {expanded && (
        <div className="mt-3 pt-2 border-t border-cyber-line/50 space-y-2">
          <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-400">
            <div>设备: <span className="text-cyber-cyan">{task.deviceId}</span></div>
            <div>班次: <span className="text-slate-200">{task.shift}</span></div>
            <div>创建: <span className="text-slate-200">{formatDeadline(task.createdAt)}</span></div>
            {task.startedAt && (
              <div>开始: <span className="text-slate-200">{formatDeadline(task.startedAt)}</span></div>
            )}
            {task.completedAt && (
              <div>完成: <span className="text-emerald-400">{formatDeadline(task.completedAt)}</span></div>
            )}
            {task.acceptedAt && (
              <div>验收: <span className="text-emerald-400">{formatDeadline(task.acceptedAt)}</span></div>
            )}
          </div>

          {deviceAlerts.length > 0 && (isInProgress || isPending) && (
            <div className="p-2 rounded border border-amber-500/30 bg-amber-950/20">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-mono text-amber-400 flex items-center gap-1">
                  <Bell size={10} />
                  关联告警 ({deviceAlerts.length})
                </span>
                <button
                  onClick={handleAcknowledgeAlerts}
                  className="text-[9px] font-mono px-1.5 py-0.5 rounded
                    bg-emerald-900/30 text-emerald-400 border border-emerald-500/40
                    hover:bg-emerald-900/50 flex items-center gap-0.5"
                >
                  <BellOff size={9} />
                  全部确认
                </button>
              </div>
              <div className="space-y-0.5">
                {deviceAlerts.slice(0, 3).map(a => (
                  <div key={a.id} className="text-[9px] font-mono text-amber-300/70 truncate">
                    {a.message}
                  </div>
                ))}
                {deviceAlerts.length > 3 && (
                  <div className="text-[9px] font-mono text-slate-500">
                    ...还有 {deviceAlerts.length - 3} 条
                  </div>
                )}
              </div>
            </div>
          )}

          {isCompleted && task.alertCount === 0 && (
            <div className="p-2 rounded border border-emerald-500/30 bg-emerald-950/20 flex items-center gap-2">
              <CheckCircle2 size={14} className="text-emerald-400" />
              <span className="text-[10px] font-mono text-emerald-400">
                告警已归零，可验收通过
              </span>
            </div>
          )}

          {isCompleted && task.alertCount > 0 && (
            <div className="p-2 rounded border border-amber-500/30 bg-amber-950/20 flex items-center gap-2">
              <AlertTriangle size={14} className="text-amber-400" />
              <span className="text-[10px] font-mono text-amber-400">
                仍有 {task.alertCount} 条未确认告警，需先确认后验收
              </span>
            </div>
          )}

          <div className="flex items-center gap-2 pt-1">
            {(isPending || isOverdue) && (
              <button
                onClick={handleStart}
                className="flex items-center gap-1 text-[10px] font-mono px-2 py-1 rounded
                  bg-cyber-cyan/10 text-cyber-cyan border border-cyber-cyan/40
                  hover:bg-cyber-cyan/20 hover:shadow-neon-cyan transition-all"
              >
                <Play size={10} />
                开始巡检
              </button>
            )}
            {isInProgress && (
              <button
                onClick={handleComplete}
                className="flex items-center gap-1 text-[10px] font-mono px-2 py-1 rounded
                  bg-emerald-900/30 text-emerald-400 border border-emerald-500/40
                  hover:bg-emerald-900/50 transition-all"
              >
                <CheckCircle2 size={10} />
                完成巡检
              </button>
            )}
            {isCompleted && task.alertCount === 0 && !task.acceptedAt && (
              <button
                onClick={handleAccept}
                className="flex items-center gap-1 text-[10px] font-mono px-2 py-1 rounded
                  bg-emerald-900/30 text-emerald-400 border border-emerald-500/40
                  hover:bg-emerald-900/50 hover:shadow-neon-green transition-all"
              >
                <ShieldCheck size={10} />
                验收通过
              </button>
            )}
            {isCompleted && task.alertCount > 0 && !task.acceptedAt && (
              <button
                onClick={handleAccept}
                className="flex items-center gap-1 text-[10px] font-mono px-2 py-1 rounded
                  bg-amber-900/30 text-amber-400 border border-amber-500/50
                  hover:bg-amber-900/50 hover:shadow-neon-amber transition-all"
              >
                <ShieldCheck size={10} />
                归零验收
              </button>
            )}
            {task.acceptedAt && (
              <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-400">
                <ShieldCheck size={10} />
                已验收
              </span>
            )}
            <button
              onClick={handleDelete}
              className="flex items-center gap-1 text-[10px] font-mono px-2 py-1 rounded
                bg-slate-800/50 text-slate-500 border border-slate-600/50
                hover:bg-rose-900/30 hover:text-rose-400 hover:border-rose-500/50 transition-all ml-auto"
            >
              <Trash2 size={10} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
