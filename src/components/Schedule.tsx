import React from 'react';
import { Habit, Completion } from '../types';
import { format, isSameDay } from 'date-fns';
import { Clock, CheckCircle2, Circle, Calendar } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface ScheduleProps {
  habits: Habit[];
  completions: Completion[];
}

const Schedule: React.FC<ScheduleProps> = ({ habits, completions }) => {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const todayStr = format(today, 'yyyy-MM-dd');

  const scheduledHabits = habits
    .filter(h => h.reminder_enabled && h.reminder_time && (h.reminder_days?.includes(dayOfWeek) || !h.reminder_days || h.reminder_days.length === 0))
    .sort((a, b) => (a.reminder_time || '').localeCompare(b.reminder_time || ''));

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const date = new Date();
    date.setHours(parseInt(hours), parseInt(minutes));
    return format(date, 'hh:mm a');
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col gap-2 px-2">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight font-display text-[color:var(--text-primary)]">Today's Schedule</h1>
        <p className="text-[color:var(--text-secondary)] flex items-center gap-2 text-sm sm:text-base">
          <Calendar size={16} />
          {format(today, 'EEEE, MMMM do')}
        </p>
      </header>

      {scheduledHabits.length > 0 ? (
        <div className="relative space-y-0 pb-8 px-2">
          {/* Vertical Line */}
          <div className="absolute left-[19px] top-4 bottom-4 w-0.5 bg-zinc-200 dark:bg-zinc-800" />

          {scheduledHabits.map((habit, idx) => {
            const isDone = completions.some(c => c.habit_id === habit.habit_id && c.date === todayStr);
            
            return (
              <motion.div 
                key={habit.habit_id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="relative flex gap-4 sm:gap-8 pb-8 sm:pb-10 last:pb-0 group"
              >
                {/* Timeline Node */}
                <div className={cn(
                  "relative z-10 w-10 h-10 rounded-full flex items-center justify-center border-4 border-[color:var(--bg-primary)] transition-all duration-500 shrink-0",
                  isDone ? "bg-emerald-500 text-white" : "bg-zinc-100 dark:bg-zinc-800 text-[color:var(--text-secondary)]"
                )}>
                  {isDone ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="text-xs sm:text-sm font-bold text-emerald-500 flex items-center gap-1.5">
                      <Clock size={14} />
                      {formatTime(habit.reminder_time!)}
                    </span>
                    <span className="text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-[color:var(--text-secondary)] uppercase tracking-widest">
                      {habit.category}
                    </span>
                  </div>
                  
                  <div className={cn(
                    "premium-card p-4 sm:p-6 rounded-xl bg-[color:var(--bg-card)] shadow-md transition-all duration-500",
                    isDone ? "bg-emerald-500/5 border-emerald-500/20" : "group-hover:bg-zinc-50 dark:group-hover:bg-zinc-900/50"
                  )}>
                    <h3 className={cn("text-lg sm:text-xl font-semibold tracking-tight font-display text-[color:var(--text-primary)]", isDone && "text-[color:var(--text-secondary)] line-through")}>
                      {habit.habit_name}
                    </h3>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="premium-card p-8 sm:p-12 rounded-xl bg-[color:var(--bg-card)] shadow-md text-center space-y-4 border-2 border-dashed border-zinc-200 dark:border-white/5">
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-zinc-100 dark:bg-zinc-800 rounded-2xl sm:rounded-3xl flex items-center justify-center mx-auto text-[color:var(--text-secondary)]">
            <Clock size={24} className="sm:w-8 sm:h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg sm:text-xl font-semibold font-display text-[color:var(--text-primary)]">No habits scheduled for today</h3>
            <p className="text-[color:var(--text-secondary)] text-xs sm:text-sm">Add a reminder time to your habits to see them here.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Schedule;
