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
        className="flex flex-col items-center justify-center p-12 text-center space-y-6 bg-zinc-900/30 rounded-[48px] border-2 border-dashed border-white/5"
      >
        <div className="w-20 h-20 bg-emerald-500/10 rounded-3xl flex items-center justify-center text-emerald-500">
          <Leaf size={40} />
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-bold font-display">Welcome to HabitPro 🌿</h3>
          <p className="text-zinc-500 max-w-xs mx-auto">
            Start building better habits today. Create your first habit to begin your journey.
          </p>
        </div>
        {onAction && (
          <button 
            onClick={onAction}
            className="flex items-center gap-2 bg-emerald-500 text-white px-8 py-4 rounded-2xl font-bold shadow-xl shadow-emerald-500/20 hover:bg-emerald-600 transition-all"
          >
            <Plus size={20} />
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
      className="flex flex-col items-center justify-center p-10 text-center space-y-4 bg-zinc-900/20 rounded-[40px] border border-white/5"
    >
      <div className="w-16 h-16 bg-zinc-800 rounded-2xl flex items-center justify-center text-zinc-500">
        <Leaf size={32} />
      </div>
      <p className="text-zinc-500 text-sm max-w-xs mx-auto leading-relaxed">
        No activity yet. Complete your first habit to start earning XP and generating insights.
      </p>
    </motion.div>
  );
};

export default EmptyState;
