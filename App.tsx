import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, CheckCircle2, ListChecks, ArrowRight, MousePointer2, Check, Share2, Link as LinkIcon, DownloadCloud } from 'lucide-react';
import { InputArea } from './components/InputArea';
import { DataRow } from './components/DataRow';
import { DetailModal } from './components/DetailModal';
import { ShareModal } from './components/ShareModal';
import { cn } from './lib/utils';
import LZString from 'lz-string';

interface LineData {
  text: string;
  color: string;
}

const App: React.FC = () => {
  const [inputText, setInputText] = useState("");
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());
  const [justCopied, setJustCopied] = useState(false);
  const [viewingData, setViewingData] = useState<LineData | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showToast, setShowToast] = useState<{show: boolean, message: string}>({ show: false, message: '' });

  // Check URL for shared data on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const encodedData = params.get('data');
    if (encodedData) {
        try {
            // Decode spaces first just in case the browser url encoding was aggressive
            const safeEncoded = encodedData.replace(/ /g, '+');
            const decoded = LZString.decompressFromEncodedURIComponent(safeEncoded);
            
            if (decoded) {
                setInputText(decoded);
                setShowToast({ show: true, message: 'Cloud Data Loaded!' });
                setTimeout(() => setShowToast({ show: false, message: '' }), 4000);
                
                // Clean URL purely to clean up the address bar
                const cleanUrl = new URL(window.location.href);
                cleanUrl.searchParams.delete('data');
                window.history.replaceState({}, document.title, cleanUrl.toString());
            }
        } catch (e) {
            console.error("Failed to decompress data", e);
            setShowToast({ show: true, message: 'Error loading data' });
        }
    }
  }, []);

  // Parse lines, filtering out empty ones.
  const lines: LineData[] = useMemo(() => {
    return inputText.split('\n')
      .filter(line => line.trim().length > 0)
      .map(line => {
        // 1. Explicitly replace %20 with space first.
        let processed = line.replace(/%20/g, ' ');
        try {
            // 2. Attempt to decode other URI components (like %2C, %3A etc.)
            processed = decodeURIComponent(processed);
        } catch (e) {
            // Fallback
        }

        // 3. Parse and strip (set:color=...) tag
        let color = 'green'; // Default to green
        const colorMatch = processed.match(/\(set:color=(red|orange|yellow|green|rainbow)\)/i);
        if (colorMatch) {
            color = colorMatch[1].toLowerCase();
            processed = processed.replace(colorMatch[0], '').trim();
        }

        return { text: processed, color };
      });
  }, [inputText]);

  const toggleSelection = (index: number) => {
    const newSet = new Set(selectedIndices);
    if (newSet.has(index)) {
      newSet.delete(index);
    } else {
      newSet.add(index);
    }
    setSelectedIndices(newSet);
  };

  const selectAll = () => {
    if (selectedIndices.size === lines.length) {
      setSelectedIndices(new Set());
    } else {
      const all = new Set(lines.map((_, i) => i));
      setSelectedIndices(all);
    }
  };

  const copySelected = async () => {
    if (selectedIndices.size === 0) return;

    // Sort indices to maintain order
    const sortedIndices = Array.from(selectedIndices).sort((a: number, b: number) => a - b);
    // Only copy the clean text, not the color tag
    const textToCopy = sortedIndices.map((i) => lines[i as number].text).join('\n');

    try {
      await navigator.clipboard.writeText(textToCopy);
      setJustCopied(true);
      setTimeout(() => setJustCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handleClear = () => {
      if(window.confirm('ล้างข้อมูลทั้งหมด? (Clear all data?)')) {
          setInputText("");
          setSelectedIndices(new Set());
      }
  }

  return (
    <div className="min-h-screen bg-background text-slate-100 flex flex-col font-sans overflow-hidden relative">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {showToast.show && (
            <motion.div 
                initial={{ opacity: 0, y: -50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -50 }}
                className="fixed top-20 left-1/2 -translate-x-1/2 z-[70] bg-slate-800 border border-indigo-500/50 text-indigo-100 px-6 py-3 rounded-full shadow-2xl flex items-center gap-3"
            >
                <DownloadCloud className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-medium">{showToast.message}</span>
            </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <AnimatePresence>
        {viewingData && (
            <DetailModal 
                data={viewingData} 
                onClose={() => setViewingData(null)} 
            />
        )}
        {showShareModal && (
            <ShareModal 
                data={inputText} 
                onClose={() => setShowShareModal(false)} 
            />
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="h-16 border-b border-slate-800 bg-surface/50 backdrop-blur-md flex items-center justify-between px-6 shrink-0 z-10 relative">
        <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <ListChecks className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 hidden sm:block">
                LinePicker
            </h1>
            <h1 className="text-xl font-bold text-white sm:hidden">LP</h1>
        </div>

        <div className="flex items-center gap-4">
             <button 
                onClick={() => setShowShareModal(true)}
                disabled={!inputText}
                className={cn(
                    "flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300 border active:scale-95",
                    inputText 
                        ? "bg-indigo-600/20 border-indigo-500/50 text-indigo-300 hover:bg-indigo-600 hover:text-white cursor-pointer" 
                        : "bg-slate-800/50 border-slate-700 text-slate-500 cursor-not-allowed"
                )}
             >
                <Share2 className="w-4 h-4" />
                <span className="hidden sm:inline">Share Cloud</span>
             </button>
             <div className="text-xs text-slate-500 font-mono hidden md:block">
                v1.1.0 • Online
            </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        
        {/* Left: Input Area */}
        <section className="flex-1 p-4 md:p-6 h-[40vh] md:h-full min-h-[300px] flex flex-col">
            <h2 className="text-sm font-semibold text-slate-400 mb-3 flex items-center gap-2">
                <span className="w-5 h-5 rounded bg-slate-800 flex items-center justify-center text-xs border border-slate-700">1</span>
                SOURCE DATA (วางข้อมูล)
            </h2>
            <div className="flex-1">
                 <InputArea 
                    value={inputText} 
                    onChange={setInputText} 
                    onClear={handleClear}
                />
            </div>
        </section>

        {/* Divider (Mobile only) */}
        <div className="h-px bg-slate-800 w-full md:hidden" />

        {/* Right: Output/Selection Area */}
        <section className="flex-1 p-4 md:p-6 bg-slate-900/50 h-full flex flex-col relative">
             <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-slate-400 flex items-center gap-2">
                    <span className="w-5 h-5 rounded bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs border border-indigo-500/30">2</span>
                    SELECT & COPY (เลือกรายการ)
                </h2>
                
                {lines.length > 0 && (
                    <button 
                        onClick={selectAll}
                        className="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
                    >
                        {selectedIndices.size === lines.length ? 'Deselect All' : 'Select All'}
                    </button>
                )}
             </div>

             {/* The Scrollable List */}
             <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar relative">
                {lines.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-600 gap-4 opacity-50">
                        <div className="p-4 rounded-full bg-slate-800/50">
                            <MousePointer2 className="w-8 h-8" />
                        </div>
                        <p className="text-sm">Waiting for data...</p>
                    </div>
                ) : (
                    <div className="space-y-2 pb-32">
                        <AnimatePresence>
                            {lines.map((item, index) => (
                                <DataRow
                                    key={`${index}-${item.text.substring(0, 10)}`}
                                    index={index}
                                    content={item.text}
                                    isSelected={selectedIndices.has(index)}
                                    onToggle={() => toggleSelection(index)}
                                    onViewDetail={() => setViewingData(item)}
                                />
                            ))}
                        </AnimatePresence>
                    </div>
                )}
             </div>

             {/* 
                Floating Action Bar - Bicycle Gear Style
             */}
             <div className="absolute bottom-8 left-0 right-0 z-20 pointer-events-none flex justify-center">
                 <AnimatePresence>
                    {selectedIndices.size > 0 && (
                        <motion.button
                            onClick={copySelected}
                            initial={{ y: 100, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 100, opacity: 0 }}
                            className="pointer-events-auto relative group flex items-center"
                        >
                            {/* Left Part (Text Bar) - Connects to the gear */}
                            <div className={cn(
                                "h-12 pl-6 pr-8 bg-slate-800 rounded-l-full flex flex-col justify-center border-y border-l border-slate-600 transition-all duration-300 relative z-10 -mr-4 shadow-xl",
                                justCopied ? "bg-slate-900 border-emerald-500/30" : "group-hover:bg-slate-750"
                            )}>
                                <span className={cn(
                                    "text-[10px] uppercase font-bold tracking-wider transition-colors",
                                    justCopied ? "text-emerald-400" : "text-slate-400"
                                )}>
                                    {justCopied ? 'Complete' : 'Ready to Copy'}
                                </span>
                                <span className="text-sm font-mono text-white font-bold">
                                    {selectedIndices.size} Items Selected
                                </span>
                            </div>

                            {/* Right Part (The Gear/Circle) */}
                            <div className={cn(
                                "relative flex items-center justify-center rounded-full shadow-2xl transition-all duration-500 z-20 overflow-hidden",
                                // Size changes dramatically on copy
                                justCopied ? "w-24 h-24 scale-110 -translate-y-2" : "w-16 h-16 bg-indigo-600 hover:bg-indigo-500"
                            )}>
                                {/* Background for Gear */}
                                <div className={cn(
                                    "absolute inset-0 transition-all duration-500",
                                    justCopied ? "bg-emerald-500 animate-rainbow" : "bg-indigo-600"
                                )} />

                                {/* Spinning Border Effect (The "Teeth" of the gear visual) */}
                                {justCopied && (
                                     <div className="absolute inset-0 border-[4px] border-dashed border-white/30 rounded-full animate-spin-slow" />
                                )}

                                {/* Icon Container */}
                                <div className="relative z-10 text-white">
                                    {justCopied ? (
                                        <motion.div
                                            initial={{ scale: 0, rotate: -180 }}
                                            animate={{ scale: 1.5, rotate: 0 }}
                                            transition={{ type: "spring", stiffness: 200, damping: 12 }}
                                        >
                                            <Check className="w-8 h-8 stroke-[4px] drop-shadow-md" />
                                        </motion.div>
                                    ) : (
                                        <Copy className="w-6 h-6 group-hover:scale-110 transition-transform" />
                                    )}
                                </div>
                            </div>

                            {/* Connection Joint (Visual Fix for overlap) */}
                            <div className={cn(
                                "absolute left-[50%] top-1/2 -translate-y-1/2 w-4 h-8 bg-slate-800 z-0",
                                justCopied && "opacity-0"
                            )} />
                        </motion.button>
                    )}
                 </AnimatePresence>
             </div>
        </section>
      </main>
    </div>
  );
};

export default App;