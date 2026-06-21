import React, { useState } from 'react';
import { ShiftName } from '../../types';
import { useTaskStore } from '../../store/useTaskStore';
import { useMonitorStore } from '../../store/useMonitorStore';
import { X, Send, Clock } from 'lucide-react';

interface Props {
  deviceId: string;
  onClose: () => void;
}

const SHIFTS: ShiftName[] = ['夜班', '中班', '白班'];

function getDefaultDeadline(shift: ShiftName): number {
  const now = new Date();
  const h = now.getHours();
  let deadlineHour: number;
  if (shift === '夜班') {
    deadlineHour = h >= 20 || h < 6 ? 6 : 30;
  } else if (shift === '中班') {
    deadlineHour = h >= 14 && h < 22 ? 22 : 14;
  } else {
    deadlineHour = h >= 6 && h < 14 ? 14 : 6;
  }
  const deadline = new Date(now);
  deadline.setHours(deadlineHour, 0, 0, 0);
  if (deadline.getTime() <= Date.now()) {
    deadline.setDate(deadline.getDate() + 1);
  }
  return deadline.getTime();
}

function formatLocalDateTime(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const da = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${mo}-${da}T${h}:${mi}`;
}

export const DispatchModal: React.FC<Props> = ({ deviceId, onClose }) => {
  const devices = useMonitorStore(s => s.devices);
  const device = devices[deviceId];
  const dispatchTask = useTaskStore(s => s.dispatchTask);

  const [shift, setShift] = useState<ShiftName>('夜班');
  const [deadline, setDeadline] = useState(() => getDefaultDeadline('夜班'));
  const [description, setDescription] = useState(
    device ? `${device.name}巡检：` : ''
  );

  const handleShiftChange = (s: ShiftName) => {
    setShift(s);
    setDeadline(getDefaultDeadline(s));
  };

  const handleDeadlineChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = new Date(e.target.value).getTime();
    if (!isNaN(val)) setDeadline(val);
  };

  const handleSubmit = () => {
    if (!description.trim()) return;
    dispatchTask(deviceId, shift, deadline, description.trim());
    onClose();
  };

  const deadlineStr = formatLocalDateTime(deadline);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-[420px] rounded-xl border border-cyber-cyan/40 bg-cyber-panel shadow-neon-cyan relative overflow-hidden hud-corner"
        onClick={e => e.stopPropagation()}
      >
        <div className="absolute inset-0 pointer-events-none cyber-grid opacity-20" />

        <div className="relative p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Send size={16} className="text-cyber-cyan" />
              <span className="font-orbitron text-sm tracking-[0.15em] text-cyber-cyan neon-text-cyan">
                派发巡检单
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

          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                目标设备
              </label>
              <div className="px-3 py-2 rounded-lg bg-slate-800/60 border border-cyber-line text-sm text-cyber-cyan font-mono">
                {deviceId} · {device?.name || '未知设备'}
              </div>
            </div>

            <div>
              <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                班次
              </label>
              <div className="flex gap-2">
                {SHIFTS.map(s => (
                  <button
                    key={s}
                    onClick={() => handleShiftChange(s)}
                    className={`flex-1 py-2 rounded-lg text-xs font-mono border transition-all
                      ${shift === s
                        ? 'bg-cyber-cyan/15 text-cyber-cyan border-cyber-cyan/50 shadow-neon-cyan'
                        : 'bg-slate-800/40 text-slate-400 border-slate-600/50 hover:text-slate-200'
                      }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1 mb-1">
                <Clock size={10} />
                截止时间
              </label>
              <input
                type="datetime-local"
                value={deadlineStr}
                onChange={handleDeadlineChange}
                className="w-full px-3 py-2 rounded-lg bg-slate-800/60 border border-cyber-line
                  text-sm text-slate-200 font-mono
                  focus:border-cyber-cyan/50 focus:outline-none focus:shadow-neon-cyan transition-all"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                巡检描述
              </label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 rounded-lg bg-slate-800/60 border border-cyber-line
                  text-sm text-slate-200 font-mono resize-none
                  focus:border-cyber-cyan/50 focus:outline-none focus:shadow-neon-cyan transition-all"
                placeholder="描述巡检内容..."
              />
            </div>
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
              onClick={handleSubmit}
              disabled={!description.trim()}
              className={`px-4 py-2 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-all
                ${description.trim()
                  ? 'bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/50 hover:shadow-neon-cyan'
                  : 'bg-slate-800/40 text-slate-500 border border-slate-600/50 cursor-not-allowed'
                }`}
            >
              <Send size={12} />
              确认派单
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
