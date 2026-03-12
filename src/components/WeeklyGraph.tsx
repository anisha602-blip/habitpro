import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { format, subDays, eachDayOfInterval } from 'date-fns';
import { Completion, Habit } from '../types';

interface WeeklyGraphProps {
  habits: Habit[];
  completions: Completion[];
}

export const WeeklyGraph: React.FC<WeeklyGraphProps> = ({ habits, completions }) => {
  const last7Days = eachDayOfInterval({
    start: subDays(new Date(), 6),
    end: new Date()
  });

  const data = last7Days.map(day => {
    const dateStr = format(day, 'yyyy-MM-dd');
    const count = completions.filter(c => c.date === dateStr).length;
    const percentage = habits.length > 0 ? (count / habits.length) * 100 : 0;
    return {
      name: format(day, 'EEE'),
      percentage: Math.round(percentage),
      fullDate: format(day, 'MMM d'),
    };
  });

  return (
    <div className="w-full h-[240px] mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={1} />
              <stop offset="100%" stopColor="#059669" stopOpacity={0.8} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" opacity={0.5} />
          <XAxis 
            dataKey="name" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#9ca3af', fontSize: 11, fontWeight: 600 }}
            dy={10}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#9ca3af', fontSize: 11, fontWeight: 600 }}
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
          />
          <Tooltip 
            cursor={{ fill: 'rgba(16, 185, 129, 0.05)', radius: 12 }}
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                return (
                  <div className="bg-[color:var(--bg-card)] border border-zinc-200 dark:border-zinc-800 p-3 rounded-2xl shadow-xl">
                    <p className="text-[10px] font-bold text-[color:var(--text-secondary)] uppercase tracking-widest mb-1">{payload[0].payload.fullDate}</p>
                    <p className="text-lg font-bold text-emerald-500">{payload[0].value}% <span className="text-xs font-medium text-[color:var(--text-secondary)]">Done</span></p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Bar 
            dataKey="percentage" 
            radius={[10, 10, 10, 10]} 
            barSize={32}
            animationDuration={1500}
            animationEasing="ease-out"
          >
            {data.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill="url(#barGradient)"
                style={{ filter: 'drop-shadow(0 4px 6px rgba(16, 185, 129, 0.2))' }}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
