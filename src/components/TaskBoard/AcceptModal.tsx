import React from 'react';
import { InspectionTask } from '../../types';
import { useTaskStore } from '../../store/useTaskStore';
import { useMonitorStore } from '../../store/useMonitorStore';
import { X, ShieldCheck, CheckCircle2, AlertTriangle } from 'lucide-react';

interface Props {
  task: InspectionTask;
  onClose: () => void;
}

export const AcceptModal: React.FC<Props> = ({ task, onClose }) => {
  const acceptTask = useTaskStore(s => s.acceptTask);
  const alerts = useMonitorStore(s => s.alerts);
  const acknowledgeAlert = useMonitorStore(s => s.acknowledgeAlert);

  const deviceAlerts = alerts.filter(a => a.deviceId === task.deviceId && !a.acknowledged);
  const canAccept = deviceAlerts.length === 0;

  const handleAccept = () => {
    acceptTask(task.id);
    onClose();
  };

  const handleAcknowledgeAll = () => {
    deviceAlerts.forEach(a => acknowledgeAlert(a.id));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-[440px] rounded-xl border border-emerald-500/40 bg-cyber-panel shadow-neon-green relative overflow-hidden hud-corner"
        onClick={e => e.stopPropagation()}
      >
        <div className="absolute inset-0 pointer-events-none cyber-grid opacity-20" />

        <div className="relative p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-400" />
              <span className="font-orbitron text-sm tracking-[0.15em] text-emerald-400 neon-text-green">
                巡检验收
              </span>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded flex items-center justify-center
                bg-slate-800/60 text-slate-400 border border-slate-600/50
                hover:text-rose-400 hover:border-rose-500/50 transition-all"
            >
              <X size={14} />
            </button>
          </div>

          <div className="space-y-3">
            <div className="px-3 py-2 rounded-lg bg-slate-800/60 border border-cyber-line">
              <div className="text-[10px] font-mono text-slate-400 mb-1">工单</div>
              <div className="text-sm text-cyber-cyan font-mono">{task.id}</div>
            </div>

            <div className="px-3 py-2 rounded-lg bg-slate-800/60 border border-cyber-line">
              <div className="text-[10px] font-mono text-slate-400 mb-1">巡检内容</div>
              <div className="text-xs text-slate-200 leading-snug">{task.description}</div>
            </div>

            {deviceAlerts.length > 0 ? (
              <div className="p-3 rounded-lg border border-amber-500/40 bg-amber-950/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono text-amber-400 flex items-center gap-1">
                    <AlertTriangle size={12} />
                    存在 {deviceAlerts.length} 条未确认告警
                  </span>
                  <button
                    onClick={handleAcknowledgeAll}
                    className="text-[10px] font-mono px-2 py-1 rounded
                      bg-emerald-900/30 text-emerald-400 border border-emerald-500/40
                      hover:bg-emerald-900/50 flex items-center gap-1"
                  >
                    <CheckCircle2 size={10} />
                    全部确认
                  </button>
                </div>
                <div className="space-y-1">
                  {deviceAlerts.slice(0, 5).map(a => (
                    <div key={a.id} className="text-[10px] font-mono text-amber-300/70 truncate">
                      {a.message}
                    </div>
                  ))}
                </div>
                <div className="mt-2 text-[10px] font-mono text-amber-400/70">
                  请先确认所有告警后再验收
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-lg border border-emerald-500/40 bg-emerald-950/20 flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-400" />
                <div>
                  <div className="text-xs text-emerald-400 font-mono">告警已归零</div>
                  <div className="text-[10px] text-emerald-400/70">设备状态正常，可通过验收</div>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 mt-5 pt-4 border-t border-cyber-line/50">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-mono
                bg-slate-800/60 text-slate-400 border border-slate-600/50
                hover:text-slate-200 transition-all"
            >
              取消
            </button>
            <button
              onClick={handleAccept}
              disabled={!canAccept}
              className={`px-4 py-2 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-all
                ${canAccept
                  ? 'bg-emerald-900/30 text-emerald-400 border border-emerald-500/50 hover:shadow-neon-green'
                  : 'bg-slate-800/40 text-slate-500 border border-slate-600/50 cursor-not-allowed'
                }`}
            >
              <ShieldCheck size={12} />
              确认验收
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
