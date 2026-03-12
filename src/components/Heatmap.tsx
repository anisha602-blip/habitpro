import React, { useMemo } from 'react';
import { format, subDays, eachDayOfInterval, isSameDay } from 'date-fns';
import { Completion } from '../types';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface HeatmapProps {
  completions: Completion[];
}

const Heatmap: React.FC<HeatmapProps> = ({ completions }) => {
  const days = useMemo(() => {
    const end = new Date();
    const start = subDays(end, 90);
    return eachDayOfInterval({ start, end });
  }, []);

  const getDayIntensity = (date: Date) => {
    const count = completions.filter(c => isSameDay(new Date(c.date), date)).length;
    if (count === 0) return 0;
    if (count <= 2) return 1;
    return 2;
  };

  const intensityColors = [
    'bg-zinc-100 dark:bg-zinc-800/50', // 0
    'bg-emerald-500/40', // 1-2
    'bg-emerald-500', // 3+
  ];

  return (
    <section className="premium-card p-6 sm:p-8 rounded-xl bg-[color:var(--bg-card)] shadow-md space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[color:var(--text-secondary)]">90-Day Activity</h2>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1 sm:gap-1.5">
            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-sm bg-zinc-100 dark:bg-zinc-800/50" />
            <span className="text-[8px] sm:text-[9px] font-bold text-[color:var(--text-secondary)] uppercase tracking-widest">0</span>
          </div>
          <div className="flex items-center gap-1 sm:gap-1.5">
            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-sm bg-emerald-500/40" />
            <span className="text-[8px] sm:text-[9px] font-bold text-[color:var(--text-secondary)] uppercase tracking-widest">1-2</span>
          </div>
          <div className="flex items-center gap-1 sm:gap-1.5">
            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-sm bg-emerald-500" />
            <span className="text-[8px] sm:text-[9px] font-bold text-[color:var(--text-secondary)] uppercase tracking-widest">3+</span>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto pb-2 scrollbar-hide">
        <div className="grid grid-flow-col grid-rows-7 gap-1 sm:gap-1.5 min-w-max">
          {days.map((day, idx) => {
            const intensity = getDayIntensity(day);
            const count = completions.filter(c => isSameDay(new Date(c.date), day)).length;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.002 }}
                className={cn(
                  "w-2.5 h-2.5 sm:w-3 sm:h-3 md:w-4 md:h-4 rounded-sm transition-all duration-300 hover:scale-125 hover:z-10 cursor-pointer relative group",
                  intensityColors[intensity]
                )}
              >
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-zinc-900 text-white text-[10px] font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20 border border-white/5 shadow-xl">
                  {format(day, 'MMM d')}: {count} habits
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Heatmap;
