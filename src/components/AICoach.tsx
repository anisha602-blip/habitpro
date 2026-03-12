import React, { useMemo } from 'react';
import { Habit, Completion } from '../types';
import { Sparkles, TrendingUp, AlertCircle, Clock } from 'lucide-react';
import { motion } from 'motion/react';
import { subDays, format, isSameDay, parseISO } from 'date-fns';

interface AICoachProps {
  habits: Habit[];
  completions: Completion[];
}

interface Suggestion {
  id: string;
  type: 'success' | 'warning' | 'info';
  title: string;
  message: string;
  icon: React.ReactNode;
}

const AICoach: React.FC<AICoachProps> = ({ habits, completions }) => {
  const suggestions = useMemo(() => {
    const result: Suggestion[] = [];
    const last7Days = Array.from({ length: 7 }, (_, i) => subDays(new Date(), i));

    habits.forEach(habit => {
      const habitCompletions = completions.filter(c => c.habit_id === habit.habit_id);
      const recentCompletions = habitCompletions.filter(c => {
        const date = parseISO(c.date);
        return last7Days.some(d => isSameDay(d, date));
      });

      const completionRate = (recentCompletions.length / 7) * 100;

      // Rule 1: High consistency
      if (habit.streak >= 5) {
        result.push({
          id: `streak-${habit.habit_id}`,
          type: 'success',
          title: 'Consistency King',
          message: `You are very consistent with ${habit.habit_name}. Consider increasing your daily goal to challenge yourself!`,
          icon: <TrendingUp className="text-emerald-500" size={20} />
        });
      }

      // Rule 2: Low completion rate
      if (completionRate < 40 && habitCompletions.length > 0) {
        result.push({
          id: `low-rate-${habit.habit_id}`,
          type: 'warning',
          title: 'Struggling Habit',
          message: `You completed ${habit.habit_name} only ${Math.round(completionRate)}% this week. Try scheduling it earlier in the day when you have more energy.`,
          icon: <AlertCircle className="text-amber-500" size={20} />
        });
      }

      // Rule 3: Reminder suggestion
      if (!habit.reminder_enabled && completionRate < 60) {
        result.push({
          id: `reminder-${habit.habit_id}`,
          type: 'info',
          title: 'Nudge Needed?',
          message: `Setting a reminder for ${habit.habit_name} could help you stay on track. Try a quiet time like 8:00 AM.`,
          icon: <Clock className="text-blue-500" size={20} />
        });
      }
    });

    // Default suggestion if none
    if (result.length === 0) {
      result.push({
        id: 'default',
        type: 'info',
        title: 'Welcome to AI Coach',
        message: 'Keep tracking your habits! I will analyze your progress and provide personalized insights here.',
        icon: <Sparkles className="text-purple-500" size={20} />
      });
    }

    return result.slice(0, 3); // Show top 3
  }, [habits, completions]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="text-emerald-500" size={20} />
        <h3 className="text-lg font-bold font-display">AI Habit Coach</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {suggestions.map((suggestion, index) => (
          <motion.div
            key={suggestion.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-zinc-900/50 backdrop-blur-xl border border-white/10 rounded-[32px] p-6 hover:bg-zinc-800/50 transition-all group"
          >
            <div className="flex items-start gap-4">
              <div className="p-3 bg-zinc-800 rounded-2xl group-hover:scale-110 transition-transform">
                {suggestion.icon}
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-sm">{suggestion.title}</h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {suggestion.message}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default AICoach;
