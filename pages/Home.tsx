
import React, { useState, useRef } from 'react';
import { useStore } from '../store/useStore';
import { Plus, CheckCircle2, X, UploadCloud } from 'lucide-react';

const Home: React.FC = () => {
  const { addEntry, getTotals } = useStore();
  const totals = getTotals();
  const [justAdded, setJustAdded] = React.useState<number | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAdd = async (h: number) => {
    await addEntry(h, selectedFile || undefined);
    setJustAdded(h);
    setSelectedFile(null);
    if (navigator.vibrate) navigator.vibrate(50);
    setTimeout(() => setJustAdded(null), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/') || file.type === 'application/pdf') {
        setSelectedFile(file);
      }
    }
  };

  // SVG Chart for Monthly Totals with cumulative text inside bars
  const renderChart = () => {
    if (totals.history.length === 0) return null;
    
    const maxVal = Math.max(...totals.history.map(h => h.total), 1);
    const chartHeight = 160;
    const chartWidth = 320;
    const barWidth = chartWidth / Math.max(totals.history.length, 6);

    return (
      <div className="brutalist-card bg-white p-6 space-y-4">
        <h3 className="text-xs font-black uppercase text-gray-500 tracking-widest">Cumul Mensuel</h3>
        <div className="overflow-x-auto pb-2">
          <svg width={chartWidth} height={chartHeight} className="overflow-visible">
            {totals.history.map((item, i) => {
              const h = (item.total / maxVal) * (chartHeight - 40);
              const xPos = i * barWidth;
              const barCenter = xPos + (barWidth - 8) / 2;
              
              return (
                <g key={item.month}>
                  <rect
                    x={xPos}
                    y={chartHeight - h - 20}
                    width={barWidth - 8}
                    height={h}
                    fill="#2563eb"
                    stroke="black"
                    strokeWidth="2"
                  />
                  {/* Label on top of the bar */}
                  <text
                    x={barCenter}
                    y={chartHeight - h - 25}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="900"
                    fill="black"
                  >
                    {item.total.toFixed(1)}h
                  </text>
                  {/* Month Label */}
                  <text
                    x={barCenter}
                    y={chartHeight}
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="900"
                    fill="black"
                    className="uppercase"
                  >
                    {item.month.split('-')[1]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Left Column: Totals & Saisie */}
      <div className="space-y-8">
        <section className="space-y-4">
          <h2 className="text-xs font-black uppercase text-gray-500 tracking-widest">Aujourd'hui</h2>
          <div className="brutalist-card bg-white p-8 flex flex-col items-center justify-center relative overflow-hidden">
            <div className="absolute top-2 right-2 flex gap-1">
               <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            </div>
            <span className="text-7xl font-black">{totals.daily.toFixed(1)}</span>
            <span className="text-sm font-bold uppercase mt-2">Heures Supplémentaires</span>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-4">
          <div className="brutalist-card bg-white p-4">
            <span className="text-[10px] font-black uppercase text-gray-400 block mb-1">Semaine</span>
            <span className="text-2xl font-black">{totals.weekly.toFixed(1)}h</span>
          </div>
          <div className="brutalist-card bg-white p-4">
            <span className="text-[10px] font-black uppercase text-gray-400 block mb-1">Mois</span>
            <span className="text-2xl font-black">{totals.monthly.toFixed(1)}h</span>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xs font-black uppercase text-gray-500 tracking-widest">Saisie avec Preuve</h2>
          </div>
          
          {/* Drag and Drop Zone */}
          <div 
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer transition-all duration-200 border-2 border-dashed p-6 text-center ${
              isDragging 
                ? 'bg-blue-100 border-blue-600 border-solid scale-[1.02]' 
                : selectedFile 
                  ? 'bg-green-50 border-green-600 border-solid' 
                  : 'bg-white border-black hover:bg-gray-50'
            } brutalist-card`}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept="image/*,.pdf"
            />
            
            {selectedFile ? (
              <div className="flex flex-col items-center gap-2">
                <div className="bg-green-600 text-white p-2 rounded-full">
                  <CheckCircle2 size={24} />
                </div>
                <div className="text-xs font-black uppercase truncate max-w-[200px]">Preuve : {selectedFile.name}</div>
                <button 
                  onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}
                  className="text-[10px] font-bold text-red-500 hover:underline uppercase"
                >
                  Supprimer la sélection
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <UploadCloud size={32} className={isDragging ? 'text-blue-600 animate-bounce' : 'text-gray-400'} />
                <div className="space-y-1">
                  <p className="text-sm font-black uppercase">Glissez votre capture d'écran ici</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase italic">Ou cliquez pour parcourir (JPG, PNG, PDF)</p>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[0.5, 1, 2].map((val) => (
              <button
                key={val}
                onClick={() => handleAdd(val)}
                className="brutalist-card brutalist-button bg-blue-600 text-white py-6 flex flex-col items-center justify-center gap-1"
              >
                <Plus size={20} strokeWidth={4} />
                <span className="text-xl font-black">+{val >= 1 ? val : '30m'}</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Right Column: Chart & Summary */}
      <div className="space-y-8">
        <section className="space-y-4">
          <h2 className="text-xs font-black uppercase text-gray-500 tracking-widest">Statistiques</h2>
          {renderChart()}
          {!totals.history.length && (
            <div className="brutalist-card bg-white p-12 text-center text-gray-400 font-bold italic">
              Vos statistiques mensuelles apparaîtront ici.
            </div>
          )}
        </section>

        <section className="brutalist-card bg-black text-white p-6 space-y-4">
          <h2 className="text-xs font-black uppercase text-gray-400 tracking-widest">Cumul Global</h2>
          <div className="flex justify-between items-end">
             <span className="text-5xl font-black">{totals.global.toFixed(1)}h</span>
             <span className="text-xs font-bold uppercase opacity-60">Total Heures sup'</span>
          </div>
        </section>
      </div>

      {justAdded && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[60] animate-bounce">
          <div className="bg-green-500 text-white border-2 border-black px-4 py-2 flex items-center gap-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <CheckCircle2 size={18} />
            <span className="font-bold">+{justAdded}h Enregistré ✓</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
