import React from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday } from 'date-fns';
import { Completion, Habit } from '../types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface CalendarViewProps {
  habit: Habit;
  habitCompletions: string[];
}

export const CalendarView: React.FC<CalendarViewProps> = ({ habit, habitCompletions }) => {
  const today = new Date();
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  return (
    <div className="mt-4">
      <div className="grid grid-cols-7 gap-1">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => (
          <div key={day} className="text-[10px] font-bold text-center text-[color:var(--text-secondary)] py-1">
            {day}
          </div>
        ))}
        {days.map(day => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const isCompleted = habitCompletions.includes(dateStr);
          const isCurrentDay = isToday(day);

          return (
            <div
              key={dateStr}
              className={cn(
                "aspect-square rounded-md flex items-center justify-center text-[10px] transition-all duration-200",
                isCompleted ? "text-white" : "text-[color:var(--text-secondary)]",
                isCurrentDay && !isCompleted && "border border-zinc-300 dark:border-zinc-600"
              )}
              style={{
                backgroundColor: isCompleted ? (habit as any).color || '#10b981' : 'transparent'
              }}
              title={dateStr}
            >
              {format(day, 'd')}
            </div>
          );
        })}
      </div>
    </div>
  );
};
