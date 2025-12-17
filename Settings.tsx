import React, { useState } from 'react';
import { Participant, Prize, RiggedConfig } from './types';
import { generateMockParticipants } from './geminiService';
import { parseExcelFile } from './excelService';
import { Trash2, Plus, Upload, Wand2, Star, UserCheck } from 'lucide-react';

interface SettingsProps {
  participants: Participant[];
  setParticipants: React.Dispatch<React.SetStateAction<Participant[]>>;
  prizes: Prize[];
  setPrizes: React.Dispatch<React.SetStateAction<Prize[]>>;
  riggedConfig: RiggedConfig;
  setRiggedConfig: React.Dispatch<React.SetStateAction<RiggedConfig>>;
  onClose: () => void;
}

const Settings: React.FC<SettingsProps> = ({
  participants,
  setParticipants,
  prizes,
  setPrizes,
  riggedConfig,
  setRiggedConfig,
  onClose
}) => {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'participants' | 'prizes' | 'rigging'>('participants');

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const newPeople = await generateMockParticipants(30);
      setParticipants(prev => [...prev, ...newPeople]);
    } catch (e) {
      alert("生成失败，请重试。");
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        const newPeople = await parseExcelFile(e.target.files[0]);
        setParticipants(prev => [...prev, ...newPeople]);
      } catch (err) {
        alert("文件解析失败，请确保是有效的 Excel 或 CSV 文件。");
      }
    }
  };

  const addPrize = () => {
    setPrizes(prev => [
      ...prev,
      {
        id: `prize-${Date.now()}`,
        name: '新奖品',
        count: 1,
        image: 'https://picsum.photos/200',
        level: prev.length + 1
      }
    ]);
  };

  const updatePrize = (id: string, field: keyof Prize, value: any) => {
    setPrizes(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const removePrize = (id: string) => {
    setPrizes(prev => prev.filter(p => p.id !== id));
  };

  const clearParticipants = () => setParticipants([]);

  // Rigging Logic Helper
  const toggleRigged = (prizeId: string, participantId: string) => {
    setRiggedConfig(prev => {
      const currentList = prev[prizeId] || [];
      if (currentList.includes(participantId)) {
        return { ...prev, [prizeId]: currentList.filter(id => id !== participantId) };
      } else {
        return { ...prev, [prizeId]: [...currentList, participantId] };
      }
    });
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/90 backdrop-blur-xl p-4 animate-fade-in">
      <div className="bg-slate-800 w-full max-w-5xl h-[90vh] rounded-2xl border border-slate-700 shadow-2xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-900/50">
          <h2 className="text-2xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">
            系统设置
          </h2>
          <button 
            onClick={onClose}
            className="px-6 py-2 rounded-full bg-slate-700 hover:bg-slate-600 transition-colors font-semibold"
          >
            保存并返回
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-700">
          {[
            { id: 'participants', label: '人员名单', icon: <Upload size={18} /> },
            { id: 'prizes', label: '奖品配置', icon: <Star size={18} /> },
            { id: 'rigging', label: '内定规则', icon: <UserCheck size={18} /> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-4 flex items-center justify-center gap-2 font-medium transition-all ${
                activeTab === tab.id 
                  ? 'bg-slate-700/50 text-cyan-400 border-b-2 border-cyan-400' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          
          {/* PARTICIPANTS TAB */}
          {activeTab === 'participants' && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-4">
                <button 
                  onClick={handleGenerate} 
                  disabled={loading}
                  className="flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-500 rounded-lg font-semibold transition-all shadow-lg shadow-purple-900/20 disabled:opacity-50"
                >
                  <Wand2 size={20} />
                  {loading ? '生成中...' : '自动生成虚拟名单'}
                </button>
                
                <label className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold transition-all shadow-lg shadow-blue-900/20 cursor-pointer">
                  <Upload size={20} />
                  导入 Excel/CSV
                  <input type="file" accept=".xlsx, .xls, .csv" onChange={handleFileUpload} className="hidden" />
                </label>

                <button 
                  onClick={clearParticipants}
                  className="px-6 py-3 bg-red-900/50 hover:bg-red-900 text-red-200 rounded-lg border border-red-800 transition-colors ml-auto"
                >
                  清空名单
                </button>
              </div>

              <div className="bg-slate-900 rounded-xl border border-slate-700 overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-800 text-slate-400">
                    <tr>
                      <th className="p-4">姓名</th>
                      <th className="p-4">部门</th>
                      <th className="p-4">状态</th>
                      <th className="p-4 text-right">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {participants.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-slate-500">暂无人员数据，请点击自动生成或导入文件。</td>
                      </tr>
                    ) : (
                      participants.map(p => (
                        <tr key={p.id} className="border-t border-slate-800 hover:bg-slate-800/50">
                          <td className="p-4 font-medium">{p.name}</td>
                          <td className="p-4 text-slate-400">{p.department}</td>
                          <td className="p-4">
                            {p.isWinner ? (
                              <span className="px-2 py-1 text-xs bg-green-900 text-green-300 rounded-full">已中奖</span>
                            ) : (
                              <span className="px-2 py-1 text-xs bg-slate-700 text-slate-300 rounded-full">待定</span>
                            )}
                          </td>
                          <td className="p-4 text-right">
                             <button 
                               onClick={() => setParticipants(prev => prev.filter(x => x.id !== p.id))}
                               className="text-slate-500 hover:text-red-400"
                             >
                               <Trash2 size={16} />
                             </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PRIZES TAB */}
          {activeTab === 'prizes' && (
            <div className="space-y-6">
              <button 
                onClick={addPrize}
                className="w-full py-4 border-2 border-dashed border-slate-600 rounded-xl text-slate-400 hover:text-cyan-400 hover:border-cyan-400 hover:bg-slate-800/50 transition-all flex items-center justify-center gap-2 font-medium"
              >
                <Plus size={20} /> 添加新奖项
              </button>

              <div className="grid gap-4">
                {prizes.map((prize) => (
                  <div key={prize.id} className="bg-slate-900 p-6 rounded-xl border border-slate-700 flex gap-6 items-start">
                    <div className="w-24 h-24 bg-slate-800 rounded-lg overflow-hidden shrink-0">
                      <img src={prize.image} alt="prize" className="w-full h-full object-cover opacity-80" />
                    </div>
                    <div className="flex-1 grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-slate-500 mb-1">奖品名称</label>
                        <input 
                          value={prize.name} 
                          onChange={(e) => updatePrize(prize.id, 'name', e.target.value)}
                          className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white focus:border-cyan-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-500 mb-1">奖品数量</label>
                        <input 
                          type="number"
                          value={prize.count} 
                          onChange={(e) => updatePrize(prize.id, 'count', parseInt(e.target.value))}
                          className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white focus:border-cyan-500 outline-none"
                        />
                      </div>
                      <div className="col-span-2">
                         <label className="block text-xs text-slate-500 mb-1">图片链接 (URL)</label>
                         <input 
                          value={prize.image} 
                          onChange={(e) => updatePrize(prize.id, 'image', e.target.value)}
                          className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-xs text-slate-300 focus:border-cyan-500 outline-none"
                        />
                      </div>
                    </div>
                    <button 
                      onClick={() => removePrize(prize.id)}
                      className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* RIGGING TAB */}
          {activeTab === 'rigging' && (
            <div className="space-y-6">
              <div className="bg-amber-900/20 border border-amber-700/50 p-4 rounded-lg text-amber-200 text-sm">
                <strong>秘密区域：</strong> 配置“内定中奖人”。如果某人被分配到某个奖项，且未中奖，抽奖时将优先选中。
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-[500px]">
                {/* Left: Prizes List */}
                <div className="bg-slate-900 rounded-xl border border-slate-700 p-4 overflow-y-auto">
                  <h3 className="text-slate-400 text-sm font-bold uppercase mb-4 sticky top-0 bg-slate-900 py-2">选择奖项</h3>
                  {prizes.map(prize => (
                    <div key={prize.id} className="mb-6">
                      <div className="flex items-center gap-3 mb-2 pb-2 border-b border-slate-800">
                        <div className="w-8 h-8 rounded bg-slate-800 overflow-hidden">
                          <img src={prize.image} className="w-full h-full object-cover" />
                        </div>
                        <span className="font-semibold text-cyan-400">{prize.name}</span>
                        <span className="text-xs text-slate-500">({prize.count} 个)</span>
                      </div>
                      <div className="pl-4 space-y-1">
                        <p className="text-xs text-slate-500 mb-1">已内定人员：</p>
                        {riggedConfig[prize.id]?.map(pid => {
                          const p = participants.find(x => x.id === pid);
                          return p ? (
                            <div key={pid} className="flex items-center justify-between bg-slate-800 px-2 py-1 rounded text-sm">
                              <span className="text-purple-300">{p.name}</span>
                              <button onClick={() => toggleRigged(prize.id, pid)} className="text-red-400 hover:text-red-300">×</button>
                            </div>
                          ) : null;
                        })}
                        {(!riggedConfig[prize.id] || riggedConfig[prize.id].length === 0) && (
                          <span className="text-xs text-slate-600 italic">暂无配置</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Right: Participants Search & Assign */}
                <div className="bg-slate-900 rounded-xl border border-slate-700 p-4 overflow-y-auto flex flex-col">
                  <h3 className="text-slate-400 text-sm font-bold uppercase mb-4">分配人员</h3>
                  <div className="flex-1 overflow-y-auto space-y-2">
                    {participants.map(p => (
                      <div key={p.id} className="flex items-center justify-between p-2 hover:bg-slate-800 rounded border border-transparent hover:border-slate-700 group">
                        <div>
                          <p className="font-medium text-slate-200">{p.name}</p>
                          <p className="text-xs text-slate-500">{p.department}</p>
                        </div>
                        
                        {/* Dropdown to assign to prize */}
                        <select 
                          className="bg-slate-950 text-xs border border-slate-700 rounded px-2 py-1 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100"
                          onChange={(e) => {
                            if (e.target.value) {
                              toggleRigged(e.target.value, p.id);
                              e.target.value = ""; // Reset dropdown
                            }
                          }}
                        >
                          <option value="">+ 分配给...</option>
                          {prizes.map(pr => (
                            <option 
                              key={pr.id} 
                              value={pr.id}
                              disabled={riggedConfig[pr.id]?.includes(p.id)}
                            >
                              {pr.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;