import React, { useState, useEffect, useCallback } from 'react';
import { Settings, Maximize, Radio, Tv, MonitorPlay, X, Clock, PlaySquare, Tag, Play, Pause, Rewind, FastForward, Scissors, Square } from 'lucide-react';

// Default initial data for our 4 inputs
const INITIAL_INPUTS = [
  { id: 1, name: 'CAM 1 (WIDE)', seed: 'stadium1' },
  { id: 2, name: 'CAM 2 (CLOSE)', seed: 'crowd2' },
  { id: 3, name: 'CAM 3 (BENCH)', seed: 'nightlights' },
  { id: 4, name: 'CAM 4 (BEHIND GOAL)', seed: 'sideline' },
];

// Replay mapping constants
const REPLAY_LISTS = ['TODOS', ...Array.from({ length: 20 }, (_, i) => `${i + 1}`)];
const QUICK_TAGS = ['GOL !!', 'FALTA PERIGOSA', 'CARTÃO AMARELO', 'CARTÃO VERMELHO', 'DEFESAÇA', 'VAR / REVISÃO', 'INÍCIO', 'FIM'];

const INITIAL_REPLAY_MARKS = [
  { id: '1', timecode: '00:15:30', label: 'Início Partida', cam: 1, listId: '1' },
  { id: '2', timecode: '00:22:15', label: 'Falta Perigosa - Cartão Amarelo', cam: 2, listId: '3' },
  { id: '3', timecode: '00:44:00', label: 'Gol Ituano', cam: 4, listId: '2' },
];

export default function App() {
  const [inputs, setInputs] = useState(INITIAL_INPUTS);
  const [previewId, setPreviewId] = useState(1);
  const [programId, setProgramId] = useState(3);
  const [isLive, setIsLive] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  // Replay Marks & Controls
  const [replayMarks, setReplayMarks] = useState(INITIAL_REPLAY_MARKS);
  const [activeTab, setActiveTab] = useState(REPLAY_LISTS[1]); // Defaults to list "1"
  const [mockClock, setMockClock] = useState('00:00:00');
  const [playbackSpeed, setPlaybackSpeed] = useState(100);
  const [isPlaying, setIsPlaying] = useState(false);

  // Simple clock generator to simulate stream time
  useEffect(() => {
     let seconds = 3600; // start at 1h
     const timer = setInterval(() => {
        seconds++;
        const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
        const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        setMockClock(`${h}:${m}:${s}`);
     }, 1000);
     return () => clearInterval(timer);
  }, []);

  // Keyboard shortcuts
  const handleKeyDown = useCallback((e: React.KeyboardEvent | KeyboardEvent) => {
    if (isSettingsOpen) return;

    // Number keys 1-4 to select Preview
    if (e.key >= '1' && e.key <= '4') {
      const idx = parseInt(e.key, 10) - 1;
      if (inputs[idx]) {
        setPreviewId(inputs[idx].id);
      }
    }
    // Spacebar to Take/Cut (swap preview to program)
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      setProgramId(previewId);
    }
    
    // Press M to add a Replay Mark
    if (e.key.toLowerCase() === 'm') {
       const targetListId = activeTab === 'TODOS' ? '1' : activeTab;
       const newMark = {
          id: Date.now().toString(),
          timecode: mockClock,
          label: 'Nova Marcação...',
          cam: previewId,
          listId: targetListId
       };
       setReplayMarks(prev => [newMark, ...prev]);
    }
  }, [previewId, inputs, isSettingsOpen, mockClock, activeTab]);

  useEffect(() => {
    if (!isSettingsOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown, isSettingsOpen]);

  const handleTake = () => {
    setProgramId(previewId);
  };

  const handleInputChange = (index: number, newName: string) => {
    const newInputs = [...inputs];
    newInputs[index].name = newName;
    setInputs(newInputs);
  };

  const updateMarkLabel = (id: string, newLabel: string) => {
     setReplayMarks(marks => marks.map(m => m.id === id ? { ...m, label: newLabel } : m));
  };
  
  const handleRemoveMark = (id: string) => {
     setReplayMarks(marks => marks.filter(m => m.id !== id));
  }

  const handleQuickTag = (tag: string) => {
     // Appends or sets quick tag to the newest mark
     if (replayMarks.length === 0) return;
     const newestMark = replayMarks[0];
     const isDefault = newestMark.label.includes('Nova Marcação');
     const newLabel = isDefault ? tag : `${newestMark.label} - ${tag}`;
     updateMarkLabel(newestMark.id, newLabel);
  };

  const displayedMarks = activeTab === 'TODOS' 
     ? replayMarks 
     : replayMarks.filter(m => m.listId === activeTab);

  return (
    <div className="bg-[#0d0d0d] text-[#e0e0e0] w-screen h-screen overflow-hidden flex flex-col font-[-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,Helvetica,Arial,sans-serif] select-none">
      
      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center backdrop-blur-sm">
          <div className="bg-[#1a1a1a] border border-[#333] w-full max-w-md shadow-[0_0_50px_rgba(0,0,0,0.8)] flex flex-col rounded-sm">
            <div className="flex items-center justify-between p-4 border-b border-[#333]">
               <h2 className="text-[#e0e0e0] font-[800] tracking-[1px] text-[14px]">CONFIGURAÇÃO DE INPUTS</h2>
               <button onClick={() => setIsSettingsOpen(false)} className="text-[#888] hover:text-white transition-colors">
                  <X className="w-5 h-5" />
               </button>
            </div>
            <div className="p-4 flex flex-col gap-4">
               <p className="text-[#888] text-[11px] uppercase tracking-wide">
                 Defina os nomes (ou IDs) dos inputs mapeados via API do vMix/OBS:
               </p>
               {inputs.map((input, index) => (
                  <div key={input.id} className="flex flex-col gap-1.5 border-l-2 border-[#333] pl-3 hover:border-[#4cd964] transition-colors focus-within:border-[#4cd964]">
                     <label className="text-[10px] text-[#aaa] uppercase font-bold">Monitor {index + 1}</label>
                     <input 
                       type="text" 
                       value={input.name}
                       onChange={(e) => handleInputChange(index, e.target.value)}
                       className="bg-[#0d0d0d] border border-[#333] text-[#e0e0e0] px-3 py-1.5 focus:border-[#4cd964] outline-none text-[13px] font-semibold tracking-wide w-full rounded-xs transition-colors"
                       placeholder="Ex: CAM 1, VTR..."
                     />
                  </div>
               ))}
            </div>
            <div className="p-4 border-t border-[#333] flex justify-end">
               <button 
                 onClick={() => setIsSettingsOpen(false)} 
                 className="bg-[#4cd964] hover:bg-[#3ebe52] text-black px-5 py-2 font-bold text-[11px] tracking-[1px] uppercase rounded-sm transition-colors active:scale-95"
               >
                 Salvar & Fechar
               </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Navbar / Control Bar */}
      <div className="h-12 bg-[#1a1a1a] border-b border-[#333] flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-3">
          <MonitorPlay className="w-5 h-5 text-white" />
          <h1 className="font-[800] text-white tracking-[1px] text-[14px] uppercase">MULTIVIEW <span className="text-[#4cd964]">REPLAY</span> PRO</h1>
          <span className="text-[11px] px-2.5 py-1 rounded bg-[#2a2a2a] text-[#e0e0e0] border border-[#444] ml-2 flex items-center gap-1.5 font-mono">
            REC: {mockClock}
          </span>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsLive(!isLive)}
            className={`flex items-center gap-2 px-3 py-1 pb-1.5 rounded-sm text-[11px] font-bold tracking-[1px] uppercase transition-colors ${
              isLive ? 'bg-[#ff3b30] text-white animate-pulse' : 'bg-[#2a2a2a] border border-[#444] text-[#e0e0e0] hover:bg-[#333]'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            {isLive ? 'ON AIR' : 'OFFLINE'}
          </button>
          
          <button onClick={handleTake} className="flex items-center gap-2 px-3 py-1 pb-1.5 bg-[#4cd964] hover:bg-[#3ebe52] text-black rounded-sm text-[11px] font-bold tracking-[1px] uppercase active:scale-95 transition-all">
             <Tv className="w-3.5 h-3.5" />
             TAKE (Space)
          </button>

          <div className="h-full w-px bg-[#333] mx-2"></div>
          
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="text-gray-400 hover:text-white transition-colors" 
            title="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
          <button className="text-gray-400 hover:text-white transition-colors" title="Fullscreen" onClick={() => document.documentElement.requestFullscreen().catch(e => console.log(e))}>
            <Maximize className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Layout Area - Switching to flex column to accommodate Replay Marks below */}
      <div className="flex-1 p-3 flex flex-col gap-3 min-h-0">
        
        {/* TOP ROW: Preview (Left) and Program (Right) - Fixed Height */}
        <div className="h-[40%] shrink-0 grid grid-cols-2 gap-4">
          
          {/* Preview Window (Left) */}
          <div className={`relative border-2 flex flex-col bg-[#000] overflow-hidden ${
             previewId === programId ? 'border-[#ff3b30]' : 'border-[#4cd964]' // If program is same as preview, show red tally
          }`}>
             <LiveFeedView 
                seed={inputs.find(i => i.id === previewId)?.seed} 
                name={inputs.find(i => i.id === previewId)?.name || 'UNKNOWN'}
             />
             <div className="absolute top-0 left-0 bg-black/80 text-[#4cd964] text-[12px] font-bold px-[12px] py-[4px] uppercase z-10 flex items-center gap-2">
                 Preview - {inputs.find(i => i.id === previewId)?.name}
             </div>
          </div>

          {/* Program Window (Right) */}
          <div className="relative border-2 border-[#ff3b30] flex flex-col bg-[#000] overflow-hidden">
             <LiveFeedView 
                seed={inputs.find(i => i.id === programId)?.seed} 
                name={inputs.find(i => i.id === programId)?.name || 'UNKNOWN'}
             />
             
             <div className="absolute top-0 left-0 bg-black/80 text-[#ff3b30] text-[12px] font-bold px-[12px] py-[4px] uppercase z-10 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#ff3b30] animate-pulse"></span>
                Program - {inputs.find(i => i.id === programId)?.name}
             </div>

             <div className="absolute bottom-0 left-0 right-0 h-8 bg-[#ff3b30] border-t border-[#cc2e26] flex items-center justify-center">
                <span className="font-bold text-[14px] tracking-[2px] text-white">CANAL A</span>
             </div>
          </div>

        </div>

        {/* MIDDLE ROW: Inputs Grid - Fixed Height relative */}
        <div className="h-[22%] shrink-0 grid grid-cols-4 gap-2.5">
          {inputs.map((input) => {
            const isPrev = previewId === input.id;
            const isProg = programId === input.id;
            
            return (
              <RenderVideoCard 
                key={input.id}
                input={input}
                isPreview={isPrev}
                isProgram={isProg}
                onClick={() => setPreviewId(input.id)}
              />
            )
          })}
        </div>

        {/* REPLAY CONTROL DECK (Transport & Speed) */}
        <div className="bg-[#151515] border border-[#333] p-2 flex items-center justify-between gap-4 rounded-sm shrink-0">
           {/* Speed Controls */}
           <div className="flex items-center gap-2">
              <span className="text-[9px] text-[#888] font-bold uppercase tracking-widest px-1">Speed</span>
              <div className="flex bg-[#0d0d0d] p-0.5 rounded-sm border border-[#2a2a2a]">
                 {[25, 50, 75, 100].map(speed => (
                    <button
                      key={speed}
                      onClick={() => setPlaybackSpeed(speed)}
                      className={`px-3 py-1 font-bold text-[10px] rounded-[1px] transition-colors ${playbackSpeed === speed ? 'bg-[#007aff] text-white' : 'text-[#888] hover:text-[#e0e0e0] hover:bg-[#1a1a1a]'}`}
                    >
                      {speed}%
                    </button>
                 ))}
              </div>
           </div>

           <div className="w-px h-6 bg-[#333] hidden sm:block"></div>

           {/* Transport */}
           <div className="flex items-center gap-1.5">
              <button className="bg-[#2a2a2a] p-1.5 rounded-sm hover:bg-[#444] hover:text-white text-[#aaa] transition-colors" title="-5 Segundos"><Rewind className="w-4 h-4"/></button>
              <button 
                 onClick={() => setIsPlaying(!isPlaying)} 
                 className={`px-3 py-2 rounded-sm text-black flex items-center gap-1.5 font-bold text-[10px] uppercase tracking-wide transition-all active:scale-95 ${isPlaying ? 'bg-[#ffcc00] hover:bg-[#e6b800]' : 'bg-[#4cd964] hover:bg-[#3ebe52]'}`}
              >
                 {isPlaying ? <Pause fill="currentColor" className="w-3.5 h-3.5"/> : <Play fill="currentColor" className="w-3.5 h-3.5"/>}
                 {isPlaying ? 'PAUSE' : 'PLAY'}
              </button>
              <button className="bg-[#2a2a2a] p-1.5 rounded-sm hover:bg-[#444] hover:text-white text-[#aaa] transition-colors" title="+5 Segundos"><FastForward className="w-4 h-4"/></button>
           </div>

           <div className="w-px h-6 bg-[#333] hidden lg:block"></div>

           {/* Marking In/Out */}
           <div className="hidden lg:flex items-center gap-2">
              <button className="bg-[#1e1e1e] border border-[#333] hover:border-[#aaa] px-3 py-1.5 rounded-sm flex items-center gap-1.5 text-[10px] font-bold text-[#e0e0e0] transition-colors active:scale-95">
                 <Scissors className="w-3.5 h-3.5 text-[#ffcc00]"/> 
                 <span>MARK IN</span>
              </button>
              <button className="bg-[#1e1e1e] border border-[#333] hover:border-[#aaa] px-3 py-1.5 rounded-sm flex items-center gap-1.5 text-[10px] font-bold text-[#e0e0e0] transition-colors active:scale-95">
                 <Square className="w-3.5 h-3.5 text-[#ffcc00]"/> 
                 <span>MARK OUT</span>
              </button>
           </div>

           <div className="flex-1"></div>

           {/* Action */}
           <button className="bg-[#007aff] hover:bg-[#005fb8] text-white font-bold text-[10px] px-4 py-2 rounded-sm flex items-center gap-2 uppercase tracking-widest transition-colors shadow-[0_0_10px_rgba(0,122,255,0.2)]">
              <Tv className="w-4 h-4"/> EXECT REPLAY LIST
           </button>
        </div>

        {/* BOTTOM ROW: Replay Markers List - Fluid Height */}
        <div className="flex-1 flex flex-col min-h-0 pt-2 border-t mt-1 border-[#333]">
          <div className="flex items-center justify-between mb-2">
             <div className="flex items-center gap-1 overflow-x-auto w-full [&::-webkit-scrollbar]:hidden shrink-0 pr-4">
                <PlaySquare className="w-4 h-4 text-[#007aff] mr-2 shrink-0" />
                {REPLAY_LISTS.map(tab => (
                   <button 
                     key={tab}
                     onClick={() => setActiveTab(tab)}
                     className={`px-3 py-1 font-[800] text-[10px] tracking-[1px] ${tab !== 'TODOS' && 'w-8 text-center'} uppercase transition-colors shrink-0 rounded-sm ${activeTab === tab ? 'bg-[#2a2a2a] text-[#007aff] border border-[#444]' : 'bg-transparent text-[#888] border border-transparent hover:text-[#ccc] hover:bg-[#1a1a1a]'}`}
                   >
                     {tab}
                   </button>
                ))}
             </div>
             <div className="text-[10px] text-[#888] bg-[#111] px-2 py-0.5 border border-[#333] rounded-xs uppercase shrink-0 min-w-max ml-2 hidden sm:block">
                Pressione 'M'
             </div>
          </div>
          
          {/* Quick Tags Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto [&::-webkit-scrollbar]:hidden pb-2 pt-1 border-b border-[#333] mb-2 shrink-0">
            <span className="text-[#888] font-bold text-[9px] uppercase tracking-widest mr-2 shrink-0">Tags:</span>
            {QUICK_TAGS.map(tag => (
               <button 
                 key={tag}
                 onClick={() => handleQuickTag(tag)}
                 className="bg-[#2a2a2a] hover:bg-[#007aff] text-[#ccc] hover:text-white border border-[#444] hover:border-[#007aff] rounded-sm px-2.5 py-0.5 text-[9px] font-bold whitespace-nowrap transition-colors uppercase tracking-wider shrink-0"
               >
                 + {tag}
               </button>
            ))}
          </div>
          
          {/* List Container */}
          <div className="flex-1 bg-[#151515] border border-[#333] rounded-sm overflow-y-auto w-full p-2 gap-2 flex flex-col">
             {displayedMarks.map((mark) => (
                <div key={mark.id} className="flex items-center gap-3 bg-[#1e1e1e] border border-[#2a2a2a] p-2 hover:border-[#444] transition-colors group">
                   <div className="bg-[#000] text-[#007aff] font-mono text-[12px] px-2 py-1 rounded-sm border border-[#333] shrink-0 font-bold flex items-center gap-1.5">
                      <Clock className="w-3 h-3" />
                      {mark.timecode}
                   </div>
                   
                   <div className="bg-[#2a2a2a] text-[#aaa] font-bold text-[10px] px-2 py-1 rounded-sm shrink-0 border border-[#444] uppercase">
                      {inputs.find(i => i.id === mark.cam)?.name || `CAM ${mark.cam}`}
                   </div>

                   {activeTab === 'TODOS' && (
                      <div className="bg-[#333] text-[#aaa] font-bold text-[9px] px-1.5 py-0.5 rounded-sm shrink-0 border border-[#444] uppercase">
                         L{mark.listId}
                      </div>
                   )}

                   <div className="flex-1 relative flex items-center">
                     <Tag className="w-3.5 h-3.5 text-[#555] absolute left-2 pointer-events-none" />
                     <input 
                       type="text"
                       value={mark.label}
                       onChange={(e) => updateMarkLabel(mark.id, e.target.value)}
                       className="w-full bg-transparent border-none outline-none text-[#e0e0e0] text-[13px] pl-7 pr-2 py-1 focus:bg-[#000] focus:ring-1 focus:ring-[#007aff] transition-all rounded-sm placeholder-[#555]"
                       placeholder="Digite a descrição da jogada..."
                     />
                   </div>
                   
                   <div className="shrink-0 flex items-center opacity-0 group-hover:opacity-100 transition-opacity gap-1">
                      <button className="bg-[#007aff] hover:bg-[#005fb8] text-white text-[10px] font-bold px-3 py-1 rounded-sm uppercase tracking-wide">
                        Load
                      </button>
                      <button onClick={() => handleRemoveMark(mark.id)} className="bg-transparent hover:bg-[#333] text-[#888] hover:text-[#ff3b30] p-1 rounded-sm transition-colors" title="Deletar">
                        <X className="w-4 h-4" />
                      </button>
                   </div>
                </div>
             ))}

             {replayMarks.length === 0 && (
               <div className="flex-1 flex flex-col items-center justify-center text-[#555] gap-2">
                  <PlaySquare className="w-8 h-8 opacity-50" />
                  <p className="text-[12px] font-semibold tracking-wide">NENHUMA MARCAÇÃO REALIZADA</p>
               </div>
             )}
          </div>
        </div>

      </div>
    </div>
  );
}

// Subcomponents

function RenderVideoCard({ 
  input, 
  isPreview, 
  isProgram, 
  onClick 
}: { 
  input: { id: number, name: string, seed: string }, 
  isPreview: boolean, 
  isProgram: boolean,
  onClick: () => void 
}) {
  // Determine border color based on tally state
  let borderColorClass = 'border-[#333]'; // Default
  if (isProgram) {
    borderColorClass = 'border-[#ff3b30] relative z-10 box-border border-2';
  } else if (isPreview) {
    borderColorClass = 'border-[#4cd964] relative z-10 box-border border-2';
  }

  return (
    <div 
      className={`relative border bg-[#1a1a1a] cursor-pointer overflow-hidden transition-all duration-100 hover:brightness-110 flex flex-col ${borderColorClass} h-full`}
      onClick={onClick}
    >
      <div className="flex-1 relative">
        <LiveFeedView seed={input.seed} name={input.name} showNameBar={false} />
      </div>
      
      {/* Input Number Overlay matched to Theme */}
      <div className="absolute bottom-0 left-0 right-0 bg-black/70 px-2 py-1 text-[10px] flex justify-between items-center z-10">
         <span className="uppercase text-[#e0e0e0] font-semibold truncate pr-2">IN {input.id}: {input.name}</span>
         <span className="w-2 h-2 rounded-[1px] shrink-0" style={{ background: isProgram ? '#ff3b30' : isPreview ? '#4cd964' : '#444' }}></span>
      </div>
    </div>
  )
}

function LiveFeedView({ seed, name, showNameBar = false }: { seed?: string, name: string, showNameBar?: boolean }) {
  // Generate a predictable but dynamic-looking URL using picsum
  const baseImg = `https://picsum.photos/seed/${seed}/1280/720`;
  
  return (
    <div className="w-full h-full relative overflow-hidden group bg-black flex items-center justify-center text-[#333]">
       <div 
         className="absolute inset-0 bg-cover bg-center opacity-50"
         style={{
           backgroundImage: `url(${baseImg})`,
           animation: 'panZoom 60s ease-in-out infinite alternate'
         }}
       />
       <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")'}}></div>

       {showNameBar && (
         <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2 pt-6">
           <span className="text-white font-bold text-sm tracking-widest drop-shadow-md">{name}</span>
         </div>
       )}
    </div>
  )
}

