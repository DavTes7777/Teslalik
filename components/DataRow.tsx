import React from 'react';
import { motion } from 'framer-motion';
import { Check, Eye } from 'lucide-react';
import { cn } from '../lib/utils';

interface DataRowProps {
  content: string;
  isSelected: boolean;
  onToggle: () => void;
  onViewDetail: () => void;
  index: number;
}

export const DataRow: React.FC<DataRowProps> = ({ content, isSelected, onToggle, onViewDetail, index }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: index * 0.03, duration: 0.2 }}
      onClick={onToggle}
      className={cn(
        "group relative flex items-center gap-4 p-3 rounded-xl cursor-pointer border transition-all duration-300 select-none pr-12", // Added pr-12 for button space
        isSelected 
          ? "bg-indigo-500/10 border-indigo-500/50 shadow-[0_0_15px_-3px_rgba(99,102,241,0.2)]" 
          : "bg-slate-800/40 border-slate-700 hover:bg-slate-800 hover:border-slate-600"
      )}
    >
      {/* Checkbox Container */}
      <div className={cn(
        "relative flex items-center justify-center w-6 h-6 rounded-lg border-2 transition-all duration-300 shrink-0",
        isSelected
          ? "bg-accent border-accent shadow-lg shadow-accent/30"
          : "border-slate-500 group-hover:border-slate-400 bg-transparent"
      )}>
        <motion.div
            initial={false}
            animate={{ scale: isSelected ? 1 : 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 15 }}
        >
             <Check className="w-3.5 h-3.5 text-white stroke-[3px]" />
        </motion.div>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className={cn(
          "font-mono text-sm truncate transition-colors duration-200",
          isSelected ? "text-indigo-100 font-medium" : "text-slate-400 group-hover:text-slate-200"
        )}>
          {content}
        </p>
      </div>

      {/* Detail Button */}
      <button
        onClick={(e) => {
            e.stopPropagation();
            onViewDetail();
        }}
        className={cn(
            "absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-all duration-200 opacity-0 group-hover:opacity-100 focus:opacity-100",
            isSelected ? "text-indigo-300 hover:bg-indigo-500/20 hover:text-white" : "text-slate-400 hover:bg-slate-700 hover:text-white"
        )}
        title="View Details"
      >
        <Eye className="w-4 h-4" />
      </button>

      {/* Line Indicator (Decorative) */}
      <div className={cn(
        "absolute left-0 top-3 bottom-3 w-1 rounded-r-full transition-all duration-300",
        isSelected ? "bg-indigo-500" : "bg-transparent"
      )} />
    </motion.div>
  );
};