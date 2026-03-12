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
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight font-display">Today's Schedule</h1>
        <p className="text-zinc-500 flex items-center gap-2">
          <Calendar size={16} />
          {format(today, 'EEEE, MMMM do')}
        </p>
      </header>

      {scheduledHabits.length > 0 ? (
        <div className="relative space-y-0 pb-8">
          {/* Vertical Line */}
          <div className="absolute left-[19px] top-4 bottom-4 w-0.5 bg-zinc-800" />

          {scheduledHabits.map((habit, idx) => {
            const isDone = completions.some(c => c.habit_id === habit.habit_id && c.date === todayStr);
            
            return (
              <motion.div 
                key={habit.habit_id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="relative flex gap-8 pb-10 last:pb-0 group"
              >
                {/* Timeline Node */}
                <div className={cn(
                  "relative z-10 w-10 h-10 rounded-full flex items-center justify-center border-4 border-zinc-950 transition-all duration-500",
                  isDone ? "bg-emerald-500 text-white" : "bg-zinc-800 text-zinc-500"
                )}>
                  {isDone ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-emerald-500 flex items-center gap-1.5">
                      <Clock size={14} />
                      {formatTime(habit.reminder_time!)}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-500 uppercase tracking-widest">
                      {habit.category}
                    </span>
                  </div>
                  
                  <div className={cn(
                    "premium-card p-6 rounded-[32px] border border-white/5 transition-all duration-500",
                    isDone ? "bg-emerald-500/5 border-emerald-500/20 opacity-60" : "bg-zinc-900/30 group-hover:bg-zinc-900/50"
                  )}>
                    <h3 className={cn("text-xl font-bold tracking-tight font-display", isDone && "line-through")}>
                      {habit.habit_name}
                    </h3>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="premium-card p-12 rounded-[48px] bg-zinc-900/30 border-2 border-dashed border-white/5 text-center space-y-4">
          <div className="w-16 h-16 bg-zinc-800 rounded-3xl flex items-center justify-center mx-auto text-zinc-500">
            <Clock size={32} />
          </div>
          <div className="space-y-1">
            <h3 className="text-xl font-bold font-display">No habits scheduled for today</h3>
            <p className="text-zinc-500 text-sm">Add a reminder time to your habits to see them here.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Schedule;
