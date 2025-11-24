import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Copy, Share2, Link as LinkIcon, Check, Globe, AlertCircle } from 'lucide-react';
import LZString from 'lz-string';
import { cn } from '../lib/utils';

interface ShareModalProps {
  data: string;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ data, onClose }) => {
  const [generatedUrl, setGeneratedUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      // 1. Compress Data
      const compressed = LZString.compressToEncodedURIComponent(data);
      
      // 2. Construct URL safely using origin + pathname to avoid proxy garbage
      const origin = window.location.origin;
      const pathname = window.location.pathname;
      const safeBase = `${origin}${pathname}`; // e.g. https://site.com/app/
      
      // 3. Build final URL
      const url = new URL(safeBase);
      url.searchParams.set('data', compressed);
      
      setGeneratedUrl(url.toString());
    } catch (err) {
      console.error(err);
      setError('Failed to generate link. Data might be too large.');
    }
  }, [data]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = generatedUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'LinePicker Data',
          text: 'Shared data from LinePicker Pro',
          url: generatedUrl,
        });
      } catch (err) {
        console.log('User cancelled share');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm"
      />

      {/* Modal */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="relative w-full max-w-lg bg-slate-900 rounded-3xl border border-indigo-500/30 shadow-2xl overflow-hidden"
      >
        {/* Decor Header */}
        <div className="h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500 animate-rainbow" />
        
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between">
                <div className="space-y-1">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <Globe className="w-5 h-5 text-indigo-400" />
                        Share to Cloud
                    </h3>
                    <p className="text-sm text-slate-400">
                        Anyone with this link can view your data.
                    </p>
                </div>
                <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
                    <X className="w-5 h-5 text-slate-400" />
                </button>
            </div>

            {error ? (
                <div className="p-4 bg-red-900/20 border border-red-500/50 rounded-xl flex items-center gap-3 text-red-200">
                    <AlertCircle className="w-5 h-5" />
                    <span className="text-sm">{error}</span>
                </div>
            ) : (
                <>
                    {/* URL Display */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                            Generated Link
                        </label>
                        <div className="relative group">
                            <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl opacity-20 blur group-hover:opacity-40 transition duration-500" />
                            <input 
                                readOnly
                                value={generatedUrl}
                                className="relative w-full bg-slate-950 border border-slate-800 text-slate-300 text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500/50 font-mono truncate pr-24"
                            />
                            {/* Copy Button Absolute */}
                            <button
                                onClick={handleCopy}
                                className={cn(
                                    "absolute right-1 top-1 bottom-1 px-3 rounded-lg flex items-center gap-2 transition-all duration-200 font-medium text-xs",
                                    copied 
                                        ? "bg-emerald-500/20 text-emerald-400" 
                                        : "bg-slate-800 text-slate-300 hover:bg-indigo-600 hover:text-white"
                                )}
                            >
                                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                {copied ? 'Copied' : 'Copy'}
                            </button>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-1 gap-3 pt-2">
                        {navigator.share && (
                             <button
                                onClick={handleNativeShare}
                                className="flex items-center justify-center gap-2 w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-all active:scale-95 shadow-lg shadow-indigo-500/25"
                             >
                                <Share2 className="w-4 h-4" />
                                Share via App (Line/iOS)
                             </button>
                        )}
                    </div>
                </>
            )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-950/50 border-t border-slate-800 text-center">
            <p className="text-[10px] text-slate-500 font-mono">
                LINK EXPIRES: NEVER • ACCESS: PUBLIC
            </p>
        </div>

      </motion.div>
    </div>
  );
};