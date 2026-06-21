import React, { useState, useEffect, useCallback } from 'react';
import { InspectionTask, TaskStatus } from '../../types';
import { useTaskStore } from '../../store/useTaskStore';
import { useMonitorStore } from '../../store/useMonitorStore';
import { TaskCard } from './TaskCard';
import { DispatchModal } from './DispatchModal';
import { AcceptModal } from './AcceptModal';
import {
  ClipboardList, AlertTriangle, Clock, CheckCircle2,
  Plus, BellRing,
} from 'lucide-react';

type StatusTab = 'all' | TaskStatus;

const STATUS_TABS: { key: StatusTab; label: string; icon: React.ReactNode }[] = [
  { key: 'all', label: '全部', icon: <ClipboardList size={12} /> },
  { key: 'pending', label: '待处理', icon: <Clock size={12} /> },
  { key: 'in_progress', label: '进行中', icon: <ClipboardList size={12} /> },
  { key: 'overdue', label: '逾期', icon: <AlertTriangle size={12} /> },
  { key: 'completed', label: '已完成', icon: <CheckCircle2 size={12} /> },
];

export const TaskBoard: React.FC = () => {
  const tasks = useTaskStore(s => s.tasks);
  const tickOverdueCheck = useTaskStore(s => s.tickOverdueCheck);
  const [activeTab, setActiveTab] = useState<StatusTab>('all');
  const [shiftFilter, setShiftFilter] = useState<string>('all');
  const [dispatchDeviceId, setDispatchDeviceId] = useState<string | null>(null);
  const [acceptTask, setAcceptTask] = useState<InspectionTask | null>(null);
  const [showNotifBanner, setShowNotifBanner] = useState(false);

  const devices = useMonitorStore(s => s.devices);
  const deviceIds = Object.keys(devices);

  useEffect(() => {
    const interval = setInterval(() => {
      tickOverdueCheck();
    }, 5000);
    tickOverdueCheck();
    return () => clearInterval(interval);
  }, [tickOverdueCheck]);

  useEffect(() => {
    const overdue = Object.values(tasks).filter(t => t.status === 'overdue');
    if (overdue.length > 0 && 'Notification' in window) {
      if (Notification.permission === 'default') {
        setShowNotifBanner(true);
      } else if (Notification.permission === 'granted') {
        const names = overdue.map(t => devices[t.deviceId]?.name || t.deviceId).join('、');
        new Notification('巡检逾期告警', {
          body: `以下设备巡检已逾期: ${names}`,
          icon: '/favicon.svg',
          tag: 'overdue-alert',
        });
      }
    }
  }, [tasks, devices]);

  const requestNotification = useCallback(() => {
    if ('Notification' in window) {
      Notification.requestPermission().then(() => setShowNotifBanner(false));
    }
  }, []);

  const taskList = Object.values(tasks)
    .filter(t => activeTab === 'all' || t.status === activeTab)
    .filter(t => shiftFilter === 'all' || t.shift === shiftFilter)
    .sort((a, b) => {
      const statusOrder: Record<TaskStatus, number> = { overdue: 0, pending: 1, in_progress: 2, completed: 3 };
      if (statusOrder[a.status] !== statusOrder[b.status]) return statusOrder[a.status] - statusOrder[b.status];
      return a.deadline - b.deadline;
    });

  const overdueCount = Object.values(tasks).filter(t => t.status === 'overdue').length;
  const pendingCount = Object.values(tasks).filter(t => t.status === 'pending').length;
  const activeCount = Object.values(tasks).filter(t => t.status === 'in_progress').length;
  const completedCount = Object.values(tasks).filter(t => t.status === 'completed').length;

  const handleAccept = (task: InspectionTask) => {
    setAcceptTask(task);
  };

  return (
    <div className="h-full flex flex-col rounded-lg border border-cyber-line bg-cyber-panel/70 relative overflow-hidden hud-corner">
      {showNotifBanner && (
        <div className="absolute top-0 left-0 right-0 z-30 px-3 py-2 bg-amber-900/80 border-b border-amber-500/50 flex items-center justify-between">
          <span className="text-[10px] font-mono text-amber-200 flex items-center gap-1">
            <BellRing size={12} />
            开启浏览器通知以接收逾期告警
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={requestNotification}
              className="text-[10px] font-mono px-2 py-1 rounded
                bg-emerald-900/50 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-900/70"
            >
              允许通知
            </button>
            <button
              onClick={() => setShowNotifBanner(false)}
              className="text-[10px] text-amber-400 hover:text-amber-200"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <div className="px-4 pt-3 pb-2 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="font-orbitron text-xs tracking-[0.15em] text-cyber-cyan neon-text-cyan flex items-center gap-2">
            <ClipboardList size={14} />
            巡检加工单
          </span>
          <span className="text-[10px] font-mono text-slate-500">
            {Object.keys(tasks).length} TOTAL
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <select
            value={shiftFilter}
            onChange={e => setShiftFilter(e.target.value)}
            className="text-[10px] font-mono px-2 py-1 rounded
              bg-slate-800/60 text-slate-300 border border-slate-600/50
              focus:outline-none focus:border-cyber-cyan/50"
          >
            <option value="all">全部班次</option>
            <option value="夜班">夜班</option>
            <option value="中班">中班</option>
            <option value="白班">白班</option>
          </select>

          <button
            onClick={() => setDispatchDeviceId(deviceIds[0])}
            className="flex items-center gap-1 text-[10px] font-mono px-2 py-1 rounded
              bg-cyber-cyan/10 text-cyber-cyan border border-cyber-cyan/40
              hover:bg-cyber-cyan/20 hover:shadow-neon-cyan transition-all"
          >
            <Plus size={10} />
            新建
          </button>
        </div>
      </div>

      <div className="px-4 pb-2 flex items-center gap-1.5 flex-wrap">
        {STATUS_TABS.map(tab => {
          const count = tab.key === 'all'
            ? Object.keys(tasks).length
            : tab.key === 'pending' ? pendingCount
            : tab.key === 'in_progress' ? activeCount
            : tab.key === 'overdue' ? overdueCount
            : completedCount;

          const isActive = activeTab === tab.key;
          const isOverdueTab = tab.key === 'overdue' && overdueCount > 0;

          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-1 text-[10px] font-mono px-2 py-1 rounded border transition-all
                ${isActive
                  ? isOverdueTab
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/60 shadow-neon-red'
                    : 'bg-cyber-cyan/15 text-cyber-cyan border-cyber-cyan/50'
                  : 'bg-slate-800/40 text-slate-400 border-slate-600/50 hover:text-slate-200'
                }
                ${isOverdueTab && !isActive ? 'animate-blink-led' : ''}
              `}
            >
              {tab.icon}
              {tab.label}
              <span className="ml-0.5 opacity-70">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-4">
        <div className="flex flex-col gap-2">
          {taskList.length === 0 && (
            <div className="py-10 text-center text-slate-500 text-sm font-mono">
              <CheckCircle2 size={28} className="inline-block text-emerald-500/50 mb-2" />
              <div>暂无工单</div>
              <div className="text-[10px] mt-1">点击设备派发新巡检单</div>
            </div>
          )}
          {taskList.map(task => (
            <TaskCard key={task.id} task={task} onAccept={handleAccept} />
          ))}
        </div>
      </div>

      {overdueCount > 0 && (
        <div className="px-4 py-2 border-t border-rose-500/30 bg-rose-950/20 flex items-center gap-2">
          <AlertTriangle size={14} className="text-rose-400 animate-blink-led" />
          <span className="text-[11px] font-mono text-rose-300 flex-1">
            {overdueCount} 项巡检已逾期，请立即处理
          </span>
          <button
            onClick={() => setActiveTab('overdue')}
            className="text-[10px] font-mono px-2 py-1 rounded
              bg-rose-900/40 text-rose-300 border border-rose-500/50
              hover:bg-rose-900/60 transition-all"
          >
            查看逾期
          </button>
        </div>
      )}

      {dispatchDeviceId && (
        <DispatchModal
          deviceId={dispatchDeviceId}
          onClose={() => setDispatchDeviceId(null)}
        />
      )}
      {acceptTask && (
        <AcceptModal
          task={acceptTask}
          onClose={() => setAcceptTask(null)}
        />
      )}
    </div>
  );
};
