import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, Flame, Zap, TrendingUp, Bell, Edit3, Trash2, Clock, BarChart3, Check } from 'lucide-react';
import { Habit, Completion } from '../types';
import { format, parseISO, eachDayOfInterval, subDays, isSameDay } from 'date-fns';
import { cn } from '../lib/utils';
import { Bar } from 'react-chartjs-2';

interface HabitDetailsProps {
  habit: Habit;
  completions: Completion[];
  onClose: () => void;
  onEdit: (habit: Habit) => void;
  onDelete: (habitId: string) => void;
}

const HabitDetails: React.FC<HabitDetailsProps> = ({ habit, completions, onClose, onEdit, onDelete }) => {
  const habitCompletions = completions.filter(c => c.habit_id === habit.habit_id);
  const totalCompletions = habitCompletions.length;
  const creationDate = format(parseISO(habit.created_at), 'MMMM do, yyyy');

  const getWeeklyData = () => {
    const days = eachDayOfInterval({
      start: subDays(new Date(), 6),
      end: new Date()
    });

    const labels = days.map(day => format(day, 'EEE'));
    const data = days.map(day => {
      const dateStr = format(day, 'yyyy-MM-dd');
      return habitCompletions.some(c => c.date === dateStr) ? 1 : 0;
    });

    return {
      labels,
      datasets: [
        {
          label: 'Completed',
          data,
          backgroundColor: 'rgba(16, 185, 129, 0.8)',
          borderRadius: 6,
          hoverBackgroundColor: 'rgba(16, 185, 129, 1)',
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#18181b',
        padding: 12,
        cornerRadius: 12,
        displayColors: false,
        callbacks: {
          label: (context: any) => context.raw === 1 ? 'Completed' : 'Missed'
        }
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#71717a', font: { weight: 'bold' as const } },
      },
      y: {
        display: false,
        min: 0,
        max: 1.2,
      },
    },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-zinc-950/80 backdrop-blur-md" 
        onClick={onClose} 
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-2xl bg-zinc-900 rounded-[48px] p-8 md:p-12 shadow-2xl border border-white/10 max-h-[90vh] overflow-y-auto scrollbar-hide"
      >
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-emerald-500/10 text-emerald-500 rounded-2xl flex items-center justify-center">
              <Zap size={28} />
            </div>
            <div>
              <h2 className="text-3xl font-bold tracking-tight font-display">{habit.habit_name}</h2>
              <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-zinc-800 text-zinc-500 uppercase tracking-widest mt-1 inline-block">
                {habit.category}
              </span>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-zinc-800 rounded-2xl transition-all text-zinc-500">
            <X size={28} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
          <div className="space-y-6">
            <div className="flex items-center gap-4 p-5 bg-zinc-800/50 rounded-3xl border border-white/5">
              <div className="w-12 h-12 bg-orange-500/10 text-orange-500 rounded-xl flex items-center justify-center">
                <Flame size={24} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Current Streak</p>
                <p className="text-xl font-bold">{habit.streak || 0} Days</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-5 bg-zinc-800/50 rounded-3xl border border-white/5">
              <div className="w-12 h-12 bg-blue-500/10 text-blue-500 rounded-xl flex items-center justify-center">
                <Check size={24} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Total Completions</p>
                <p className="text-xl font-bold">{totalCompletions}</p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center gap-4 p-5 bg-zinc-800/50 rounded-3xl border border-white/5">
              <div className="w-12 h-12 bg-purple-500/10 text-purple-500 rounded-xl flex items-center justify-center">
                <Bell size={24} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Reminder</p>
                <p className="text-xl font-bold">{habit.reminder_enabled ? habit.reminder_time : 'Disabled'}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-5 bg-zinc-800/50 rounded-3xl border border-white/5">
              <div className="w-12 h-12 bg-zinc-500/10 text-zinc-500 rounded-xl flex items-center justify-center">
                <Calendar size={24} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Created On</p>
                <p className="text-xl font-bold">{creationDate}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6 mb-10">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-500">Weekly Progress</h3>
            <BarChart3 size={16} className="text-zinc-500" />
          </div>
          <div className="h-[180px] w-full bg-zinc-800/30 rounded-[32px] p-6 border border-white/5">
            <Bar data={getWeeklyData()} options={chartOptions} />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <button 
            onClick={() => onEdit(habit)}
            className="flex-1 flex items-center justify-center gap-3 bg-zinc-800 text-white py-5 rounded-3xl font-bold hover:bg-zinc-700 transition-all active:scale-[0.98]"
          >
            <Edit3 size={20} />
            Edit Habit
          </button>
          <button 
            onClick={() => onDelete(habit.habit_id)}
            className="flex-1 flex items-center justify-center gap-3 bg-red-500/10 text-red-500 py-5 rounded-3xl font-bold hover:bg-red-500/20 transition-all active:scale-[0.98]"
          >
            <Trash2 size={20} />
            Delete Habit
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default HabitDetails;
