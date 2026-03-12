import React from 'react';
import { motion } from 'motion/react';
import { Plus, Leaf } from 'lucide-react';

interface EmptyStateProps {
  type: 'dashboard' | 'analytics';
  onAction?: () => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({ type, onAction }) => {
  if (type === 'dashboard') {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center p-8 sm:p-12 text-center space-y-6 bg-[color:var(--bg-primary)] rounded-xl border-2 border-dashed border-zinc-200 dark:border-white/5"
      >
        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-emerald-500/10 rounded-2xl sm:rounded-3xl flex items-center justify-center text-emerald-500">
          <Leaf size={32} className="sm:w-10 sm:h-10" />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl sm:text-2xl font-semibold font-display text-[color:var(--text-primary)]">Welcome to HabitPro 🌿</h3>
          <p className="text-[color:var(--text-secondary)] text-sm sm:text-base max-w-xs mx-auto">
            Start building better habits today. Create your first habit to begin your journey.
          </p>
        </div>
        {onAction && (
          <button 
            onClick={onAction}
            className="btn-primary flex items-center gap-2 px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl text-sm sm:text-base"
          >
            <Plus size={18} className="sm:w-5 sm:h-5" />
            <span>Create First Habit</span>
          </button>
        )}
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center p-8 sm:p-10 text-center space-y-4 bg-[color:var(--bg-primary)] rounded-xl border border-zinc-200 dark:border-white/5"
    >
      <div className="w-12 h-12 sm:w-16 sm:h-16 bg-zinc-100 dark:bg-zinc-800 rounded-xl sm:rounded-2xl flex items-center justify-center text-[color:var(--text-secondary)]">
        <Leaf size={24} className="sm:w-8 sm:h-8" />
      </div>
      <p className="text-[color:var(--text-secondary)] text-xs sm:text-sm max-w-xs mx-auto leading-relaxed">
        No activity yet. Complete your first habit to start earning XP and generating insights.
      </p>
    </motion.div>
  );
};

export default EmptyState;
