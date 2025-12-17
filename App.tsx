import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Play, RotateCcw, Monitor } from 'lucide-react';
import { Participant, Prize, RiggedConfig, AppView, WinnerRecord } from './types';
import Settings from './Settings';
import LotteryMachine from './LotteryMachine';

const App: React.FC = () => {
  // --- STATE ---
  const [view, setView] = useState<AppView>(AppView.LOTTERY);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [prizes, setPrizes] = useState<Prize[]>([
    { id: 'p1', name: 'MacBook Pro', count: 1, image: 'https://picsum.photos/300', level: 1 },
    { id: 'p2', name: 'iPhone 15', count: 3, image: 'https://picsum.photos/301', level: 2 },
    { id: 'p3', name: '京东购物卡', count: 10, image: 'https://picsum.photos/302', level: 3 },
  ]);
  
  // Current Draw State
  const [currentPrizeId, setCurrentPrizeId] = useState<string>(prizes[0]?.id || '');
  const [winningRecords, setWinningRecords] = useState<WinnerRecord[]>([]);
  const [isRolling, setIsRolling] = useState(false);
  const [currentBatchWinners, setCurrentBatchWinners] = useState<Participant[]>([]);
  
  // Rigging Config
  const [riggedConfig, setRiggedConfig] = useState<RiggedConfig>({});

  // Sync current prize
  useEffect(() => {
     if (!currentPrizeId && prizes.length > 0) {
       setCurrentPrizeId(prizes[0].id);
     }
  }, [prizes]);

  // Derived Data
  const currentPrize = prizes.find(p => p.id === currentPrizeId);
  
  // Get all winners for current prize, sorted by newest first
  const winnersForCurrentPrize = winningRecords
    .filter(r => r.prizeId === currentPrizeId)
    .sort((a, b) => b.timestamp - a.timestamp)
    .map(r => participants.find(p => p.id === r.participantId))
    .filter(p => p !== undefined) as Participant[];

  const remainingCount = currentPrize ? Math.max(0, currentPrize.count - winnersForCurrentPrize.length) : 0;

  // --- LOGIC ---

  const handleDraw = () => {
    if (!currentPrize || isRolling || remainingCount <= 0) return;

    // Start Animation
    setIsRolling(true);
    setCurrentBatchWinners([]); // Clear batch so we can highlight new ones later

    // Determine Batch Size
    const batchSize = Math.min(5, remainingCount);

    setTimeout(() => {
      // EXECUTE LOTTERY LOGIC
      
      // 1. Get eligible participants
      const alreadyWonIds = new Set(winningRecords.map(w => w.participantId));
      const eligiblePool = participants.filter(p => !alreadyWonIds.has(p.id));

      if (eligiblePool.length === 0) {
        setIsRolling(false);
        alert("没有剩余的合格参与者了！");
        return;
      }

      // 2. Check Rigged Configuration
      const forcedWinnerIds = riggedConfig[currentPrizeId] || [];
      const eligibleForced = forcedWinnerIds.filter(id => !alreadyWonIds.has(id));
      
      const chosenWinners: Participant[] = [];

      // Add forced winners first
      for (const id of eligibleForced) {
        if (chosenWinners.length < batchSize) {
           const p = participants.find(part => part.id === id);
           if (p) chosenWinners.push(p);
        }
      }

      // Fill rest with randoms
      const remainingPool = eligiblePool.filter(p => !chosenWinners.find(c => c.id === p.id));
      
      while (chosenWinners.length < batchSize && remainingPool.length > 0) {
        const randomIndex = Math.floor(Math.random() * remainingPool.length);
        chosenWinners.push(remainingPool[randomIndex]);
        remainingPool.splice(randomIndex, 1);
      }

      // Finalize
      const timestamp = Date.now();
      const newRecords = chosenWinners.map(w => ({
        prizeId: currentPrizeId,
        participantId: w.id,
        timestamp: timestamp
      }));

      // Update State
      setWinningRecords(prev => [...prev, ...newRecords]);
      setParticipants(prev => prev.map(p => 
        chosenWinners.find(w => w.id === p.id) ? { ...p, isWinner: true } : p
      ));
      
      setCurrentBatchWinners(chosenWinners);
      setIsRolling(false);

      // Trigger Confetti
      if (window.confetti) {
        window.confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#22d3ee', '#d946ef', '#fbbf24']
        });
      }

    }, 2500); // 2.5s rolling time
  };

  const handleReset = () => {
    if(confirm("确定要重置所有中奖记录吗？此操作无法撤销。")) {
      setWinningRecords([]);
      setParticipants(prev => prev.map(p => ({ ...p, isWinner: false })));
      setCurrentBatchWinners([]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-fuchsia-500/30">
      
      {/* BACKGROUND EFFECTS */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-900/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-900/20 rounded-full blur-[120px]"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5"></div>
      </div>

      {/* NAVBAR */}
      <nav className="relative z-20 flex justify-between items-center px-8 py-4 bg-slate-900/50 backdrop-blur-md border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-gradient-to-r from-cyan-500 to-fuchsia-500 flex items-center justify-center font-bold font-display text-white text-sm">N</div>
          <h1 className="font-display font-bold text-xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
            星云 <span className="text-cyan-400">抽奖系统</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-4 px-4 py-1 rounded-full bg-slate-800/50 border border-white/5 text-sm">
             <span className="text-slate-400">总人数: <span className="text-white font-mono">{participants.length}</span></span>
             <span className="text-slate-600">|</span>
             <span className="text-slate-400">中奖人数: <span className="text-fuchsia-400 font-mono">{winningRecords.length}</span></span>
          </div>
          <button 
            onClick={() => setView(AppView.SETTINGS)}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white"
            title="设置"
          >
            <SettingsIcon size={24} />
          </button>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main className="relative z-10 flex-1 flex flex-col">
        {view === AppView.LOTTERY && currentPrize ? (
          <div className="flex-1 flex flex-col">
            
            {/* PRIZE SELECTOR (Tabs) */}
            <div className="flex justify-center gap-2 p-4 overflow-x-auto">
              {prizes.map(prize => {
                 const isSelected = prize.id === currentPrizeId;
                 const winnersCount = winningRecords.filter(r => r.prizeId === prize.id).length;
                 const finished = winnersCount >= prize.count;
                 
                 return (
                  <button
                    key={prize.id}
                    onClick={() => {
                      setCurrentPrizeId(prize.id);
                      setCurrentBatchWinners([]); // Clear batch highlight when switching
                    }}
                    className={`
                      relative px-6 py-2 rounded-full font-display text-sm uppercase tracking-wide transition-all border
                      ${isSelected 
                        ? 'bg-cyan-500/10 border-cyan-500 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.3)]' 
                        : 'bg-slate-800/50 border-white/5 text-slate-400 hover:border-white/20'
                      }
                      ${finished ? 'opacity-50 grayscale' : ''}
                    `}
                  >
                    {prize.name} <span className="ml-2 text-xs opacity-60">({winnersCount}/{prize.count})</span>
                    {finished && <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full text-white/80 font-bold text-xs">完成</div>}
                  </button>
                 );
              })}
            </div>

            {/* MACHINE */}
            <LotteryMachine 
              currentPrize={currentPrize}
              participants={participants}
              isRolling={isRolling}
              allWinners={winnersForCurrentPrize}
              latestWinners={currentBatchWinners}
              onComplete={() => {}}
            />

            {/* CONTROLS */}
            <div className="mt-auto mb-12 flex justify-center items-center gap-6">
               <button 
                 onClick={handleReset}
                 className="p-4 rounded-full bg-slate-800 text-slate-400 hover:bg-red-900/30 hover:text-red-400 border border-transparent hover:border-red-500/30 transition-all"
                 title="重置名单"
               >
                 <RotateCcw size={20} />
               </button>

               <button 
                 onClick={handleDraw}
                 disabled={isRolling || remainingCount === 0}
                 className={`
                    group relative px-12 py-4 rounded-2xl font-display font-bold text-xl uppercase tracking-widest transition-all
                    ${isRolling || remainingCount === 0
                       ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                       : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-[0_0_30px_rgba(8,145,178,0.4)] hover:shadow-[0_0_50px_rgba(8,145,178,0.6)] hover:scale-105 active:scale-95'
                    }
                 `}
               >
                 {isRolling ? '抽奖中...' : remainingCount === 0 ? '奖品已抽完' : '开始抽奖'}
                 
                 {/* Button Glow Effect */}
                 {!isRolling && remainingCount > 0 && (
                    <div className="absolute inset-0 rounded-2xl ring-2 ring-white/20 animate-pulse"></div>
                 )}
               </button>
               
               {/* Just a spacer for symmetry */}
               <div className="w-[52px]"></div> 
            </div>

          </div>
        ) : view === AppView.LOTTERY && !currentPrize ? (
           <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
             <SettingsIcon size={48} className="mb-4 opacity-50" />
             <p>未配置奖品，请前往设置。</p>
             <button onClick={() => setView(AppView.SETTINGS)} className="mt-4 text-cyan-400 hover:underline">打开设置</button>
           </div>
        ) : null}
      </main>

      {/* SETTINGS OVERLAY */}
      {view === AppView.SETTINGS && (
        <Settings 
          participants={participants}
          setParticipants={setParticipants}
          prizes={prizes}
          setPrizes={setPrizes}
          riggedConfig={riggedConfig}
          setRiggedConfig={setRiggedConfig}
          onClose={() => setView(AppView.LOTTERY)}
        />
      )}

    </div>
  );
};

export default App;