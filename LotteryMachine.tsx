import React, { useEffect, useState, useRef } from 'react';
import { Participant, Prize } from './types';
import { Crown, Trophy } from 'lucide-react';

interface LotteryMachineProps {
  currentPrize: Prize;
  participants: Participant[];
  isRolling: boolean;
  allWinners: Participant[];   // All winners for this prize (history)
  latestWinners: Participant[]; // Just drawn winners (for highlighting)
  onComplete: () => void;
}

const LotteryMachine: React.FC<LotteryMachineProps> = ({ 
  currentPrize, 
  participants, 
  isRolling, 
  allWinners,
  latestWinners,
  onComplete 
}) => {
  const [scrollList, setScrollList] = useState<Participant[]>([]);
  const listEndRef = useRef<HTMLDivElement>(null);

  // Initialize rolling mock list
  useEffect(() => {
    if (participants.length > 0) {
      const list = [];
      for(let i=0; i < 50; i++) {
        list.push(participants[Math.floor(Math.random() * participants.length)]);
      }
      setScrollList(list);
    }
  }, [participants]);

  // Auto-scroll to top when new winners arrive
  useEffect(() => {
    if (!isRolling && latestWinners.length > 0) {
       // Optional: scroll logic if needed, but we put newest at top usually
    }
  }, [latestWinners, isRolling]);

  return (
    <div className="relative w-full max-w-5xl mx-auto flex flex-col items-center justify-center h-[65vh]">
      
      {/* Prize Header */}
      <div className="mb-8 text-center animate-fade-in-up flex flex-col items-center">
        <div className="relative">
            <div className="absolute inset-0 bg-cyan-500 blur-[40px] opacity-20 rounded-full"></div>
            <div className="w-28 h-28 mb-4 relative rounded-full p-1 bg-gradient-to-tr from-cyan-400 to-fuchsia-500 glow-box z-10">
            <div className="w-full h-full rounded-full overflow-hidden bg-slate-900">
                <img src={currentPrize.image} alt="prize" className="w-full h-full object-cover" />
            </div>
            </div>
        </div>
        <h2 className="text-4xl md:text-5xl font-display font-black text-white uppercase tracking-wider glow-text z-10">
          {currentPrize.name}
        </h2>
        <div className="flex items-center gap-3 mt-2">
            <span className="text-cyan-300 font-mono text-lg tracking-widest border border-cyan-500/30 px-3 py-1 rounded bg-cyan-950/30">
                {isRolling ? "正在搜索目标..." : allWinners.length > 0 ? "中奖记录已归档" : "准备抽奖"}
            </span>
        </div>
      </div>

      {/* Main Stage */}
      <div className="relative w-full flex-1 min-h-0 flex flex-col">
        
        {/* MODE 1: Rolling Animation (Slot Machine) */}
        {isRolling && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center">
              <div className="w-full max-w-3xl h-64 overflow-hidden relative mask-image-gradient bg-slate-900/80 backdrop-blur-md border border-cyan-500/50 rounded-xl shadow-[0_0_50px_rgba(6,182,212,0.1)]">
                {/* Gradient Masks */}
                <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-slate-900 to-transparent z-10"></div>
                <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-slate-900 to-transparent z-10"></div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-6 h-full items-center opacity-80">
                    {[1, 2, 3].map((col) => (
                    <div key={col} className="h-[200%] overflow-hidden relative">
                        <div className={`flex flex-col gap-6 animate-slot`} style={{ animationDuration: `${0.1 + col * 0.05}s` }}>
                            {scrollList.map((p, idx) => (
                            <div key={`${col}-${idx}`} className="text-center">
                                <div className="text-2xl font-bold text-slate-300 font-display truncate">{p.name}</div>
                                <div className="text-xs text-slate-500 font-mono">{p.department}</div>
                            </div>
                            ))}
                        </div>
                    </div>
                    ))}
                </div>
              </div>
          </div>
        )}

        {/* MODE 2: Winner List (Real-time Scrolling) */}
        {!isRolling && allWinners.length > 0 && (
          <div className="absolute inset-0 z-10 flex flex-col items-center animate-fade-in">
             
             {/* The Scrolling List Container */}
             <div className="w-full max-w-4xl flex-1 overflow-y-auto custom-scrollbar px-4 pb-4">
                <div className="grid grid-cols-1 gap-3">
                    {allWinners.map((winner, idx) => {
                        const isNew = latestWinners.some(lw => lw.id === winner.id);
                        return (
                            <div 
                                key={winner.id}
                                className={`
                                    relative flex items-center justify-between p-4 rounded-xl border transition-all duration-500
                                    ${isNew 
                                        ? 'bg-slate-800 border-fuchsia-500 animate-flash z-10 scale-105 my-1' 
                                        : 'bg-slate-900/60 border-slate-700/50 hover:bg-slate-800/80'
                                    }
                                `}
                            >
                                {/* Left: Avatar & Info */}
                                <div className="flex items-center gap-4">
                                    <div className={`
                                        w-12 h-12 rounded-lg flex items-center justify-center text-lg font-bold font-display
                                        ${isNew ? 'bg-fuchsia-600 text-white shadow-[0_0_15px_rgba(217,70,239,0.5)]' : 'bg-slate-800 text-slate-400'}
                                    `}>
                                        {winner.name.charAt(0)}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className={`text-xl font-bold ${isNew ? 'text-white' : 'text-slate-300'}`}>
                                                {winner.name}
                                            </h3>
                                            {isNew && (
                                                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-fuchsia-500/20 text-fuchsia-300 rounded-full border border-fuchsia-500/30">
                                                    刚刚中奖
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs font-mono text-slate-500 uppercase tracking-widest">{winner.department}</p>
                                    </div>
                                </div>

                                {/* Right: Icon */}
                                <div className={`pr-4 ${isNew ? 'text-fuchsia-400' : 'text-slate-700'}`}>
                                    {idx === 0 ? <Crown size={24} /> : <Trophy size={20} />}
                                </div>
                            </div>
                        );
                    })}
                </div>
             </div>
             
             {/* Footer Info */}
             <div className="mt-4 text-xs text-slate-500 font-mono">
                滚动查看完整历史
             </div>
          </div>
        )}

      </div>

    </div>
  );
};

export default LotteryMachine;