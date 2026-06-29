import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, Pause, RotateCcw, SkipForward, Dices, 
  Settings, Info, Activity, History, LayoutGrid, 
  ChevronRight, BrainCircuit, BarChart3, AlertCircle 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Cell, PieChart, Pie 
} from 'recharts';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { simulateFIFO, simulateLRU, simulateOptimal } from './AlgorithmEngine';

// --- Helper Functions ---
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export default function App() {
  // State
  const [frameCount, setFrameCount] = useState(3);
  const [inputString, setInputString] = useState('7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2');
  const [algorithm, setAlgorithm] = useState('FIFO');
  const [currentStep, setCurrentStep] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1000);
  const [comparisonMode, setComparisonMode] = useState(false);

  // Parsed calculations
  const referenceString = useMemo(() => 
    inputString.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n)),
    [inputString]
  );

  const simulationData = useMemo(() => {
    if (algorithm === 'FIFO') return simulateFIFO(referenceString, frameCount);
    if (algorithm === 'LRU') return simulateLRU(referenceString, frameCount);
    return simulateOptimal(referenceString, frameCount);
  }, [referenceString, frameCount, algorithm]);

  const allAlgorithmsResults = useMemo(() => {
    return {
      FIFO: simulateFIFO(referenceString, frameCount),
      LRU: simulateLRU(referenceString, frameCount),
      Optimal: simulateOptimal(referenceString, frameCount),
    };
  }, [referenceString, frameCount]);

  // Effects
  useEffect(() => {
    let timer;
    if (isPlaying && currentStep < simulationData.history.length - 1) {
      timer = setTimeout(() => {
        setCurrentStep(prev => prev + 1);
      }, speed);
    } else if (currentStep >= simulationData.history.length - 1) {
      setIsPlaying(false);
    }
    return () => clearTimeout(timer);
  }, [isPlaying, currentStep, simulationData.history.length, speed]);

  // Handlers
  const handleRun = () => {
    if (currentStep >= simulationData.history.length - 1) setCurrentStep(-1);
    setIsPlaying(true);
  };

  const handlePause = () => setIsPlaying(false);

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStep(-1);
  };

  const handleStep = () => {
    if (currentStep < simulationData.history.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleRandom = () => {
    const len = Math.floor(Math.random() * 10) + 10;
    const str = Array.from({ length: len }, () => Math.floor(Math.random() * 10)).join(', ');
    setInputString(str);
    handleReset();
  };

  // UI Components
  const PageCard = ({ page, status, active }) => (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={cn(
        "relative w-16 h-16 rounded-xl flex items-center justify-center font-bold text-xl border-2 transition-all duration-300",
        status === 'hit' && "bg-neon-green/20 border-neon-green text-neon-green shadow-glow-green",
        status === 'fault' && "bg-neon-red/20 border-neon-red text-neon-red shadow-glow-red shake",
        status === 'empty' && "bg-white/5 border-white/10 text-white/20",
        status === 'pending' && "bg-neon-blue/20 border-neon-blue text-neon-blue shadow-glow-blue",
        active && "ring-2 ring-white ring-offset-2 ring-offset-background"
      )}
    >
      {page ?? '-'}
    </motion.div>
  );

  const StatsCard = ({ label, value, icon: Icon, color }) => (
    <div className="glass-card flex flex-col gap-2 relative overflow-hidden group">
      <div className={cn("absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity", color)}>
        <Icon size={48} />
      </div>
      <span className="text-white/60 text-sm font-medium uppercase tracking-wider">{label}</span>
      <span className={cn("text-3xl font-bold font-mono", color)}>{value}</span>
    </div>
  );

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col gap-6">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-center gap-4 py-4 border-b border-white/10">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-neon-blue/20 rounded-2xl border border-neon-blue/30">
            <BrainCircuit className="text-neon-blue" size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white flex items-center gap-2">
              Virtual Memory <span className="text-neon-blue">Simulator Pro</span>
            </h1>
            <p className="text-white/50 text-sm font-medium">Visualize Paging & Page Replacement in Real Time</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 bg-white/5 p-1 rounded-xl border border-white/10">
          <button 
            onClick={() => setComparisonMode(false)}
            className={cn("px-4 py-2 rounded-lg text-sm font-bold transition-all", !comparisonMode ? "bg-neon-blue text-white shadow-glow-blue" : "text-white/40 hover:text-white")}
          >
            Simulator
          </button>
          <button 
            onClick={() => setComparisonMode(true)}
            className={cn("px-4 py-2 rounded-lg text-sm font-bold transition-all", comparisonMode ? "bg-neon-purple text-white shadow-[0_0_15px_rgba(168,85,247,0.5)]" : "text-white/40 hover:text-white")}
          >
            Comparison Mode
          </button>
        </div>
      </header>

      <main className="grid grid-cols-1 xl:grid-cols-12 gap-6 flex-grow">
        
        {/* Left Panel: Controls */}
        {!comparisonMode && (
          <div className="xl:col-span-3 flex flex-col gap-6">
            <section className="glass-card">
              <h2 className="flex items-center gap-2 text-lg font-bold mb-6 text-white/90">
                <Settings size={20} className="text-neon-blue" />
                Control Panel
              </h2>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Page Frames</label>
                  <input 
                    type="range" min="1" max="8" 
                    value={frameCount} 
                    onChange={(e) => { setFrameCount(parseInt(e.target.value)); handleReset(); }} 
                    className="w-full accent-neon-blue"
                  />
                  <div className="flex justify-between text-xs font-mono text-white/60">
                    <span>1 Frame</span>
                    <span className="text-neon-blue font-bold">{frameCount} Frames</span>
                    <span>8 Frames</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Algorithm</label>
                  <select 
                    value={algorithm}
                    onChange={(e) => { setAlgorithm(e.target.value); handleReset(); }}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-neon-blue/50"
                  >
                    <option value="FIFO">FIFO (First In First Out)</option>
                    <option value="LRU">LRU (Least Recently Used)</option>
                    <option value="Optimal">Optimal Replacement</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Reference String</label>
                    <button onClick={handleRandom} className="text-[10px] bg-white/10 hover:bg-white/20 px-2 py-1 rounded flex items-center gap-1 transition-colors">
                      <Dices size={12} /> Random
                    </button>
                  </div>
                  <textarea 
                    value={inputString}
                    onChange={(e) => setInputString(e.target.value)}
                    className="w-full h-24 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-neon-blue/50"
                    placeholder="e.g. 7,0,1,2,0,3"
                  />
                </div>

                <div className="space-y-3 pt-4 border-t border-white/10">
                  <div className="flex gap-2">
                    {isPlaying ? (
                      <button onClick={handlePause} className="flex-1 bg-neon-yellow text-black font-black py-3 rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-all">
                        <Pause size={18} fill="currentColor" /> PAUSE
                      </button>
                    ) : (
                      <button onClick={handleRun} className="flex-1 bg-neon-blue text-white font-black py-3 rounded-xl flex items-center justify-center gap-2 shadow-glow-blue hover:opacity-90 transition-all">
                        <Play size={18} fill="currentColor" /> RUN
                      </button>
                    )}
                    <button onClick={handleReset} className="p-3 bg-white/10 text-white rounded-xl hover:bg-white/20 transition-all">
                      <RotateCcw size={20} />
                    </button>
                  </div>
                  <button onClick={handleStep} disabled={isPlaying} className="w-full py-3 border border-white/10 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
                    <SkipForward size={18} /> STEP FORWARD
                  </button>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Simulation Speed</label>
                  <input 
                    type="range" min="200" max="2500" step="100"
                    value={3000 - speed} 
                    onChange={(e) => setSpeed(3000 - parseInt(e.target.value))} 
                    className="w-full accent-neon-blue"
                  />
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Center Panel: Main Animation Area */}
        {!comparisonMode ? (
          <div className="xl:col-span-6 flex flex-col gap-6">
            <section className="glass-card flex-grow overflow-hidden flex flex-col">
              <div className="flex justify-between items-center mb-8">
                <h2 className="flex items-center gap-2 text-lg font-bold text-white/90">
                  <Activity size={20} className="text-neon-blue" />
                  Memory Visualizer
                </h2>
                <div className="bg-white/5 px-4 py-1 rounded-full text-xs font-mono text-white/50 border border-white/10">
                  STEP: <span className="text-white font-bold">{currentStep + 1}</span> / {referenceString.length}
                </div>
              </div>

              {/* Input String Visualization */}
              <div className="mb-12">
                <div className="text-xs font-bold text-white/30 uppercase tracking-[0.2em] mb-4">Upcoming Page Sequence</div>
                <div className="flex flex-wrap gap-2">
                  {referenceString.map((val, idx) => (
                    <motion.div
                      key={idx}
                      className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm border transition-all",
                        idx === currentStep ? "bg-neon-blue border-neon-blue text-white shadow-glow-blue scale-110 z-10" : 
                        idx < currentStep ? "opacity-30 bg-white/5 border-transparent" : "bg-white/10 border-white/10 text-white/70"
                      )}
                      animate={idx === currentStep ? { y: [0, -5, 0] } : {}}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                    >
                      {val}
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Memory Frames Visualization */}
              <div className="flex-grow flex flex-col justify-center items-center py-12">
                <div className="text-xs font-bold text-white/30 uppercase tracking-[0.2em] mb-8">Physical Memory Frames</div>
                <div className="relative flex flex-wrap justify-center gap-6">
                  {Array.from({ length: frameCount }).map((_, i) => {
                    const pageVal = currentStep >= 0 ? simulationData.history[currentStep].frames[i] : null;
                    const isNewlyAdded = currentStep >= 0 && !simulationData.history[currentStep].isHit && simulationData.history[currentStep].frames.indexOf(simulationData.history[currentStep].page) === i;
                    const isHit = currentStep >= 0 && simulationData.history[currentStep].isHit && simulationData.history[currentStep].frames.indexOf(simulationData.history[currentStep].page) === i;

                    return (
                      <div key={i} className="flex flex-col items-center gap-3 group relative">
                         <AnimatePresence mode="wait">
                          <motion.div
                            key={`${currentStep}-${pageVal}-${i}`}
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -20, opacity: 0 }}
                            className={cn(
                              "w-24 h-24 rounded-2xl glass flex items-center justify-center text-3xl font-black border-2 transition-all duration-500",
                              isNewlyAdded && "neon-border-red bg-neon-red/10 animate-pulse",
                              isHit && "neon-border-green bg-neon-green/10",
                              !isNewlyAdded && !isHit && pageVal !== undefined && "border-white/20 text-white/80",
                              pageVal === undefined && "border-dashed border-white/10 text-white/5"
                            )}
                          >
                            {pageVal ?? '-'}
                            
                            {/* Hover Tooltip */}
                            <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-black text-[10px] px-2 py-1 rounded border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                              {pageVal !== undefined ? `Page ${pageVal} in Frame ${i+1}` : `Frame ${i+1} Empty`}
                            </div>
                          </motion.div>
                         </AnimatePresence>
                         <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Frame {i+1}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Timeline Scrubber */}
              <div className="px-8 mb-8">
                <div className="flex justify-between items-center mb-2 px-1">
                  <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Simulation Timeline</span>
                  <span className="text-[10px] font-mono text-white/40">STEP {currentStep + 1} / {referenceString.length}</span>
                </div>
                <input 
                  type="range" min="-1" max={referenceString.length - 1} 
                  value={currentStep}
                  onChange={(e) => { setIsPlaying(false); setCurrentStep(parseInt(e.target.value)); }}
                  className="w-full h-1 bg-white/5 rounded-lg appearance-none cursor-pointer accent-neon-blue"
                />
              </div>

              {/* Animation Status Overlay */}
              <div className="mt-8 flex justify-center">
                 {currentStep >= 0 && (
                   <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={currentStep}
                    className={cn(
                      "px-8 py-4 rounded-2xl flex items-center gap-4 border",
                      simulationData.history[currentStep].isHit ? "bg-neon-green/10 border-neon-green/30 text-neon-green" : "bg-neon-red/10 border-neon-red/30 text-neon-red"
                    )}
                   >
                     {simulationData.history[currentStep].isHit ? (
                        <Activity size={24} className="animate-pulse" />
                     ) : (
                        <AlertCircle size={24} className="shake" />
                     )}
                     <div>
                       <div className="font-black text-xl tracking-tight uppercase">
                         {simulationData.history[currentStep].isHit ? 'PAGE HIT!' : 'PAGE FAULT!'}
                       </div>
                       <div className="text-xs opacity-70 font-medium">
                         {simulationData.history[currentStep].explanation}
                       </div>
                     </div>
                   </motion.div>
                 )}
              </div>
            </section>
          </div>
        ) : (
          <div className="xl:col-span-9 flex flex-col gap-6">
             <SideBySideComparison 
                data={allAlgorithmsResults} 
                referenceString={referenceString} 
             />
          </div>
        )}

        {/* Right Panel: Analytics 📊 */}
        {!comparisonMode && (
          <div className="xl:col-span-3 flex flex-col gap-6">
            <section className="grid grid-cols-1 gap-4">
              <StatsCard 
                label="Total Page Faults" 
                value={currentStep >= 0 ? simulationData.history.slice(0, currentStep + 1).filter(h => !h.isHit).length : 0} 
                icon={AlertCircle} 
                color="text-neon-red"
              />
              <StatsCard 
                label="Total Page Hits" 
                value={currentStep >= 0 ? simulationData.history.slice(0, currentStep + 1).filter(h => h.isHit).length : 0} 
                icon={Activity} 
                color="text-neon-green"
              />
              <StatsCard 
                label="Hit Ratio" 
                value={currentStep >= 0 ? `${((simulationData.history.slice(0, currentStep + 1).filter(h => h.isHit).length / (currentStep + 1)) * 100).toFixed(1)}%` : '0%'} 
                icon={BarChart3} 
                color="text-neon-blue"
              />
            </section>

            <section className="glass-card flex-grow flex flex-col">
               <h2 className="flex items-center gap-2 text-lg font-bold mb-6 text-white/90">
                <BarChart3 size={20} className="text-neon-blue" />
                Live Performance
              </h2>
              <div className="h-48 w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={[
                     { name: 'Faults', value: currentStep >= 0 ? simulationData.history.slice(0, currentStep + 1).filter(h => !h.isHit).length : 0, color: '#ef4444' },
                     { name: 'Hits', value: currentStep >= 0 ? simulationData.history.slice(0, currentStep + 1).filter(h => h.isHit).length : 0, color: '#22c55e' }
                   ]}>
                     <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                     <XAxis dataKey="name" stroke="#ffffff30" fontSize={12} />
                     <YAxis stroke="#ffffff30" fontSize={12} />
                     <Tooltip 
                        contentStyle={{ backgroundColor: '#1a1033', border: '1px solid #ffffff10', borderRadius: '8px' }}
                        itemStyle={{ fontWeight: 'bold' }}
                     />
                     <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {
                          [0, 1].map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index === 0 ? '#ef4444' : '#22c55e'} />
                          ))
                        }
                     </Bar>
                   </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-8 border-t border-white/10 pt-6">
                <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <History size={14} /> Execution Log
                </h3>
                <div className="h-48 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                  {currentStep >= 0 ? (
                    simulationData.history.slice(0, currentStep + 1).map((log, i) => (
                      <div key={i} className="text-[10px] font-mono p-2 bg-white/5 rounded border border-white/5 flex gap-2">
                        <span className="text-white/30">[{log.step}]</span>
                        <span className={cn(log.isHit ? "text-neon-green" : "text-neon-red")}>
                          PG {log.page} → {log.isHit ? 'HIT' : 'FAULT'}
                        </span>
                        <span className="text-white/60 truncate">{log.explanation}</span>
                      </div>
                    ))
                  ) : (
                    <div className="h-full flex items-center justify-center text-white/20 text-xs font-medium italic">
                      No logs yet. Start simulation to see details.
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Footer Info */}
      <footer className="py-6 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-white/30 text-[10px] font-bold uppercase tracking-[0.2em]">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-neon-blue shadow-glow-blue" /> Page Frame</div>
          <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-neon-green shadow-glow-green" /> Memory Hit</div>
          <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-neon-red shadow-glow-red" /> Page Fault</div>
        </div>
        <div>ALGO-ENGINE-V1.0 // PREMIUM EDITION</div>
      </footer>
    </div>
  );
}

function SideBySideComparison({ data, referenceString }) {
  const algos = Object.keys(data);
  const chartData = algos.map(name => ({
    name,
    faults: data[name].faults,
    hits: data[name].hits,
  }));

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {algos.map(name => (
          <section key={name} className="glass-card flex flex-col">
            <div className="flex justify-between items-center mb-6">
               <h3 className={cn(
                 "text-xl font-black tracking-tight px-3 py-1 rounded-lg border",
                 name === 'FIFO' && "text-neon-blue border-neon-blue/30 bg-neon-blue/10",
                 name === 'LRU' && "text-neon-yellow border-neon-yellow/30 bg-neon-yellow/10",
                 name === 'Optimal' && "text-neon-purple border-neon-purple/30 bg-neon-purple/10"
               )}>
                {name}
               </h3>
               <div className="text-right">
                 <div className="text-[10px] text-white/40 font-bold uppercase">Faults</div>
                 <div className="text-2xl font-black text-neon-red">{data[name].faults}</div>
               </div>
            </div>

            <div className="space-y-4">
               <div className="flex justify-between text-xs font-bold text-white/60">
                 <span>Performance Matrix</span>
                 <span>{(data[name].hits / referenceString.length * 100).toFixed(1)}% SUCCESS</span>
               </div>
               <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden flex border border-white/10">
                 <div 
                  className="h-full bg-neon-green shadow-glow-green transition-all duration-1000" 
                  style={{ width: `${(data[name].hits / referenceString.length * 100)}%` }} 
                 />
                 <div 
                  className="h-full bg-neon-red shadow-glow-red transition-all duration-1000" 
                  style={{ width: `${(data[name].faults / referenceString.length * 100)}%` }} 
                 />
               </div>
            </div>

            <div className="mt-8 flex-grow">
               <div className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-4">Step-by-Step State</div>
               <div className="max-h-64 overflow-y-auto custom-scrollbar space-y-1">
                 {data[name].history.map((h, i) => (
                   <div key={i} className="flex items-center gap-2 text-[10px] font-mono p-2 rounded bg-white/5 border border-white/5">
                     <span className="w-4 text-white/30">{i+1}</span>
                     <span className="w-6 font-bold text-white/80">{h.page}</span>
                     <span className={cn("px-2 py-0.5 rounded text-[8px] font-black", h.isHit ? "bg-neon-green/20 text-neon-green" : "bg-neon-red/20 text-neon-red")}>
                       {h.isHit ? 'HIT' : 'FLT'}
                     </span>
                     <div className="flex gap-1 overflow-x-hidden">
                       {h.frames.map((f, fi) => (
                         <span key={fi} className="w-4 h-4 rounded bg-white/10 flex items-center justify-center text-[8px]">{f}</span>
                       ))}
                     </div>
                   </div>
                 ))}
               </div>
            </div>
          </section>
        ))}
      </div>

      <section className="glass-card">
        <h2 className="text-xl font-bold mb-8 flex items-center gap-2">
          <BarChart3 className="text-neon-purple" /> Algorithm Comparison Analytics
        </h2>
        <div className="h-80 w-full">
           <ResponsiveContainer width="100%" height="100%">
             <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
               <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
               <XAxis dataKey="name" stroke="#ffffff40" />
               <YAxis stroke="#ffffff40" />
               <Tooltip 
                 contentStyle={{ backgroundColor: '#1a1033', border: '1px solid #ffffff10', borderRadius: '12px' }}
                 cursor={{ fill: '#ffffff05' }}
               />
               <Bar dataKey="faults" fill="#ef4444" radius={[6, 6, 0, 0]} name="Page Faults" />
               <Bar dataKey="hits" fill="#22c55e" radius={[6, 6, 0, 0]} name="Page Hits" />
             </BarChart>
           </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
