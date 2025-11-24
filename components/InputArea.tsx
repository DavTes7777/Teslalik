import React from 'react';
import { ClipboardList, Trash2, X } from 'lucide-react';

interface InputAreaProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
}

export const InputArea: React.FC<InputAreaProps> = ({ value, onChange, onClear }) => {
  return (
    <div className="flex flex-col h-full bg-surface rounded-2xl shadow-xl border border-slate-700 overflow-hidden relative group">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700 bg-slate-800/50 backdrop-blur-sm">
        <div className="flex items-center gap-2 text-slate-300">
          <ClipboardList className="w-4 h-4 text-indigo-400" />
          <span className="font-medium text-sm">Input Data (วางข้อมูล)</span>
        </div>
        {value && (
          <button 
            onClick={onClear}
            className="text-xs flex items-center gap-1 text-slate-400 hover:text-red-400 transition-colors px-2 py-1 rounded hover:bg-slate-700/50"
          >
            <Trash2 className="w-3 h-3" />
            ล้างข้อมูล
          </button>
        )}
      </div>
      
      <textarea
        className="flex-1 w-full bg-transparent p-4 font-mono text-sm text-slate-300 resize-none focus:outline-none placeholder:text-slate-600 leading-relaxed"
        placeholder={`วางข้อมูลของคุณที่นี่...\nตัวอย่าง:\nuser:pass\nhero:123\nskin:239\n\n(1 บรรทัด = 1 ข้อมูล)`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
      />
      
      {/* Decorative gradient at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-surface to-transparent pointer-events-none" />
    </div>
  );
};