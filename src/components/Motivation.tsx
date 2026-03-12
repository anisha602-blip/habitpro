import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Quote } from 'lucide-react';

const quotes = [
  "Small habits create big changes.",
  "Consistency beats intensity.",
  "Progress, not perfection.",
  "Your future self will thank you.",
  "The secret of your future is hidden in your daily routine.",
  "Don't stop until you're proud.",
  "Discipline is choosing between what you want now and what you want most.",
  "Success is the sum of small efforts, repeated day in and day out.",
  "The best time to start was yesterday. The second best time is now.",
  "Habits are the compound interest of self-improvement."
];

const Motivation: React.FC = () => {
  const [quote, setQuote] = useState('');

  useEffect(() => {
    // Get a quote based on the current date to keep it consistent for the day
    const today = new Date().toDateString();
    let hash = 0;
    for (let i = 0; i < today.length; i++) {
      hash = today.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % quotes.length;
    setQuote(quotes[index]);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[color:var(--bg-card)] shadow-md rounded-xl p-6 sm:p-8 relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity text-[color:var(--text-primary)]">
        <Quote size={60} className="sm:w-20 sm:h-20" />
      </div>
      <div className="relative z-10 flex flex-col items-center text-center space-y-3 sm:space-y-4">
        <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-600">
          <Quote size={20} />
        </div>
        <AnimatePresence mode="wait">
          <motion.p 
            key={quote}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            className="text-lg md:text-xl font-medium leading-relaxed italic text-[color:var(--text-primary)]"
          >
            "{quote}"
          </motion.p>
        </AnimatePresence>
        <p className="text-emerald-600 font-semibold text-sm uppercase tracking-[0.2em]">Daily Inspiration</p>
      </div>
    </motion.div>
  );
};

export default Motivation;
