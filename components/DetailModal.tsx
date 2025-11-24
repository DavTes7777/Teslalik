import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Database, Fingerprint, Cpu } from 'lucide-react';
import { cn } from '../lib/utils';

interface DetailModalProps {
  data: { text: string; color: string };
  onClose: () => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({ data, onClose }) => {
  const { text, color } = data;
  const attributes = text.split(' ').filter(Boolean);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const getStatusColorStyles = (c: string) => {
    switch (c) {
      case 'red': return {
          dot: 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.6)]',
          text: 'text-red-400'
      };
      case 'orange': return {
          dot: 'bg-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.6)]',
          text: 'text-orange-400'
      };
      case 'yellow': return {
          dot: 'bg-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.6)]',
          text: 'text-yellow-400'
      };
      case 'rainbow': return {
          dot: 'bg-gradient-to-r from-red-500 via-yellow-500 to-blue-500 animate-rainbow shadow-[0_0_15px_rgba(255,255,255,0.4)]',
          text: 'text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-yellow-400 to-blue-400 animate-rainbow font-bold'
      };
      case 'green':
      default: return {
          dot: 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.6)]',
          text: 'text-emerald-400'
      };
    }
  };

  const statusStyles = getStatusColorStyles(color);

  const getStatusText = (c: string) => {
      // Always return ONLINE unless specifically rainbow if desired, 
      // but user asked for "ONLINE divided into 5 colors"
      if (c === 'rainbow') return 'ONLINE (LEGENDARY)';
      return 'ONLINE';
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dark Overlay with Blur */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
      />

      {/* Main Container */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="relative w-full max-w-2xl z-10"
      >
        {/* Flash Effect */}
        <motion.div 
            initial={{ opacity: 0.5, scale: 0.95 }}
            animate={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 bg-white rounded-[2.5rem] pointer-events-none z-0"
        />

        {/* Ambient Glow */}
        <div className="absolute -inset-10 bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-600 blur-[80px] opacity-20 animate-pulse-fast pointer-events-none" />

        {/* 
            BORDER WRAPPER STRATEGY 
            1. Outer div sets the shape (rounded-[2.5rem]) and hides overflow.
            2. Background div creates the spinning gradient.
            3. Padding (p-[3px]) creates the gap for the border.
            4. Inner div is the actual content card.
        */}
        <div className="relative rounded-[2.5rem] overflow-hidden p-[3px] shadow-2xl">
            
            {/* The Animated Border Background */}
            <div className="absolute inset-[-50%] bg-[conic-gradient(from_0deg,#22c55e_0deg,#3b82f6_120deg,#f43f5e_240deg,#22c55e_360deg)] animate-spin-slow opacity-100" />
            
            {/* The Content Card */}
            <div className="relative bg-slate-900 rounded-[calc(2.5rem-3px)] overflow-hidden flex flex-col h-full z-10">
                
                {/* Decorative Scanlines */}
                <div className="absolute inset-0 pointer-events-none opacity-5 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-0 bg-[length:100%_4px,3px_100%]" />

                {/* Header */}
                <div className="relative z-10 flex items-center justify-between px-6 py-5 bg-slate-950/50 border-b border-white/5">
                    <div className="flex items-center gap-4">
                        <div className="p-2.5 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20">
                            <Cpu className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h3 className="font-sans font-bold text-lg text-white tracking-wide drop-shadow-md">
                                DATA INSPECTOR
                            </h3>
                            <p className="text-[10px] font-mono text-slate-400 tracking-widest uppercase">
                                Secure // Encrypted // Verified
                            </p>
                        </div>
                    </div>
                    <button 
                        onClick={onClose}
                        className="group p-2 rounded-full hover:bg-white/10 transition-all active:scale-95"
                    >
                        <X className="w-6 h-6 text-slate-400 group-hover:text-white transition-colors group-hover:rotate-90 duration-300" />
                    </button>
                </div>

                {/* Body */}
                <div className="relative z-10 p-6 space-y-6 bg-gradient-to-b from-slate-900 to-slate-950">
                    
                    {/* Raw Input Block */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <label className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                                <Database className="w-3 h-3" /> Raw Sequence
                            </label>
                            <div className="h-px flex-1 bg-gradient-to-r from-indigo-500/30 to-transparent ml-4" />
                        </div>
                    
                        <div className="relative group">
                            <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl opacity-10 group-hover:opacity-30 transition duration-500 blur" />
                            <div className="relative p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-200 break-all leading-6 shadow-inner">
                                {text}
                            </div>
                        </div>
                    </div>

                    {/* Parsed Attributes Grid */}
                    {attributes.length > 0 && (
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <label className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                                    <Fingerprint className="w-3 h-3" /> Decoded Nodes
                                </label>
                                <div className="h-px flex-1 bg-gradient-to-r from-emerald-500/30 to-transparent ml-4" />
                            </div>
                            
                            {/* Scrollable Container */}
                            <div className="max-h-[250px] overflow-y-auto pr-1 custom-scrollbar">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                    {attributes.map((attr, idx) => (
                                        <motion.div
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.05 * idx }}
                                            key={idx}
                                            className="group relative overflow-hidden rounded-lg bg-slate-900 border border-slate-800 hover:border-emerald-500/30 transition-all hover:shadow-[0_0_10px_-5px_rgba(16,185,129,0.2)] p-2.5 flex items-start gap-3"
                                        >
                                            <div className="text-slate-600 group-hover:text-emerald-500/50 transition-colors font-mono text-[9px] mt-0.5 select-none">
                                                {String(idx + 1).padStart(2, '0')}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                    <div className="text-[8px] uppercase tracking-wider text-slate-500 mb-0.5 font-bold">Segment</div>
                                                    <div className="font-mono text-[11px] text-slate-200 break-all leading-tight">{attr}</div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="relative z-10 px-6 py-4 bg-slate-950 border-t border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="relative flex h-2.5 w-2.5">
                            <span className={cn("animate-ping absolute inline-flex h-full w-full rounded-full opacity-75", statusStyles.dot.split(' ')[0])}></span>
                            <span className={cn("relative inline-flex rounded-full h-2.5 w-2.5", statusStyles.dot)}></span>
                        </div>
                        <div className={cn("text-[10px] font-mono font-bold tracking-wider", statusStyles.text)}>
                            {getStatusText(color)}
                        </div>
                    </div>
                    <div className="text-[10px] font-mono text-slate-700">
                        HASH: {Math.random().toString(36).substr(2, 6).toUpperCase()}
                    </div>
                </div>
            </div>
        </div>
      </motion.div>
    </div>
  );
};