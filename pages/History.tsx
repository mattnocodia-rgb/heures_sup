
import React, { useEffect, useState, useRef } from 'react';
import { useStore } from '../store/useStore';
import { format, parseISO, differenceInHours } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Lock, ShieldAlert, ShieldCheck, Trash2, FileText, ImageIcon, Pencil, Save, X, UploadCloud, CheckCircle2, Eye } from 'lucide-react';

const History: React.FC = () => {
  const { entries, validateChain, deleteEntry, updateEntry } = useStore();
  const [chainStatus, setChainStatus] = useState<{ isValid: boolean; brokenAt?: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editHours, setEditHours] = useState<number>(0);
  const [editFile, setEditFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    validateChain().then(setChainStatus);
  }, [entries, validateChain]);

  const isEntryLocked = (createdAt: string) => {
    const entryDate = parseISO(createdAt);
    return differenceInHours(new Date(), entryDate) >= 24;
  };

  const handleOpenAttachment = (data: string, type: string) => {
    const win = window.open();
    if (win) {
      if (type.startsWith('image/')) {
        win.document.write(`
          <style>body{margin:0;display:flex;justify-content:center;align-items:center;background:#000;height:100vh;}img{max-width:100%;max-height:100%;object-fit:contain;}</style>
          <img src="${data}" />
        `);
      } else {
        win.document.write(`<iframe src="${data}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
      }
      win.document.close();
    }
  };

  const startEditing = (entry: any) => {
    setEditingId(entry.id);
    setEditHours(entry.hours);
    setEditFile(null);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditFile(null);
  };

  const saveEdit = async () => {
    if (editingId) {
      await updateEntry(editingId, editHours, editFile || undefined);
      setEditingId(null);
      setEditFile(null);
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
        setEditFile(file);
      }
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-end">
        <h2 className="text-xs font-black uppercase text-gray-500 tracking-widest">Historique Complet</h2>
        {chainStatus && (
          <div className={`flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
            chainStatus.isValid ? 'bg-green-100 text-green-700 border-green-200' : 'bg-red-100 text-red-700 border-red-200'
          }`}>
            {chainStatus.isValid ? (
              <><ShieldCheck size={12} /> Chaîne Intègre</>
            ) : (
              <><ShieldAlert size={12} /> Rupture Détectée</>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {entries.length === 0 ? (
          <div className="col-span-full brutalist-card bg-white p-12 text-center">
            <p className="font-bold text-gray-400 italic">Aucune donnée enregistrée.</p>
          </div>
        ) : (
          entries.map((entry) => {
            const locked = isEntryLocked(entry.created_at);
            const isEditing = editingId === entry.id;

            return (
              <div 
                key={entry.id} 
                className={`brutalist-card p-4 transition-colors flex flex-col justify-between ${
                  locked ? 'bg-gray-50 opacity-90' : 'bg-white'
                } ${isEditing ? 'ring-2 ring-blue-600 shadow-none translate-x-1 translate-y-1' : ''}`}
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <span className="text-[10px] font-black text-gray-400 uppercase">
                        {format(parseISO(entry.created_at), 'EEEE d MMMM yyyy', { locale: fr })}
                      </span>
                      {isEditing ? (
                        <div className="mt-1 flex items-center gap-2">
                          <input 
                            type="number" 
                            step="0.5" 
                            value={editHours} 
                            onChange={(e) => setEditHours(Number(e.target.value))}
                            className="w-20 border-2 border-black p-1 text-lg font-black bg-white"
                          />
                          <span className="text-sm font-bold uppercase">heures</span>
                        </div>
                      ) : (
                        <h3 className="text-xl font-black">{entry.hours.toFixed(1)} heures</h3>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {locked ? (
                        <div className="text-gray-400 bg-gray-200 p-1 rounded-sm" title="Verrouillé (>24h)">
                          <Lock size={16} />
                        </div>
                      ) : isEditing ? (
                        <div className="flex gap-2">
                          <button 
                            onClick={saveEdit}
                            className="text-green-600 p-1 hover:bg-green-50 border-2 border-green-600 rounded bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[1px] active:translate-y-[1px]"
                            title="Sauvegarder"
                          >
                            <Save size={16} />
                          </button>
                          <button 
                            onClick={cancelEditing}
                            className="text-gray-500 p-1 hover:bg-gray-50 border-2 border-gray-400 rounded bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[1px] active:translate-y-[1px]"
                            title="Annuler"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button 
                            onClick={() => deleteEntry(entry.id)}
                            className="text-red-500 p-1 hover:bg-red-50 border-2 border-transparent rounded transition-all"
                            title="Supprimer"
                          >
                            <Trash2 size={16} />
                          </button>
                          <button 
                            onClick={() => startEditing(entry)}
                            className="text-blue-600 bg-white p-1 rounded-sm border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-gray-50 active:shadow-none active:translate-x-[1px] active:translate-y-[1px]"
                            title="Modifier"
                          >
                            <Pencil size={16} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {isEditing ? (
                    <div 
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`mt-2 mb-4 border-2 border-dashed p-4 text-center cursor-pointer transition-all ${
                        isDragging ? 'bg-blue-50 border-blue-600' : 'bg-gray-50 border-gray-300'
                      }`}
                    >
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={(e) => e.target.files?.[0] && setEditFile(e.target.files[0])} 
                        className="hidden" 
                        accept="image/*,.pdf"
                      />
                      {editFile ? (
                        <div className="flex flex-col items-center">
                          <CheckCircle2 size={16} className="text-green-600 mb-1" />
                          <span className="text-[10px] font-black uppercase truncate max-w-full">Remplacer par : {editFile.name}</span>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center">
                          <UploadCloud size={20} className="text-gray-400 mb-1" />
                          <span className="text-[10px] font-black uppercase">Glissez une nouvelle preuve</span>
                        </div>
                      )}
                    </div>
                  ) : entry.attachment && (
                    <div className="relative group mb-4">
                      <button 
                        onClick={() => handleOpenAttachment(entry.attachment!.data, entry.attachment!.type)}
                        className="w-full flex flex-col items-center gap-2 p-3 bg-gray-50 border-2 border-black hover:bg-white transition-all overflow-hidden"
                      >
                        {entry.attachment.type.startsWith('image/') ? (
                          <div className="w-full h-32 overflow-hidden border border-gray-200 mb-1 bg-white flex items-center justify-center">
                            <img 
                              src={entry.attachment.data} 
                              alt="Aperçu" 
                              className="max-w-full max-h-full object-contain"
                            />
                          </div>
                        ) : (
                          <div className="w-full h-32 flex items-center justify-center bg-gray-100 border border-gray-200 mb-1">
                            <FileText size={48} className="text-gray-400" />
                          </div>
                        )}
                        <div className="flex items-center justify-between w-full">
                          <div className="flex items-center gap-2 truncate">
                            {entry.attachment.type.startsWith('image/') ? <ImageIcon size={14} className="text-blue-600"/> : <FileText size={14} className="text-red-600"/>}
                            <span className="text-[10px] font-black uppercase truncate">{entry.attachment.name}</span>
                          </div>
                          <div className="bg-black text-white p-1 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity">
                            <Eye size={12} />
                          </div>
                        </div>
                      </button>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-gray-100 flex justify-between items-center mt-auto">
                  <span className="text-[9px] font-mono text-gray-400">
                    ID: {entry.id.substring(0, 8)}...
                  </span>
                  <span className="text-[9px] font-bold uppercase text-gray-400">
                    {format(parseISO(entry.created_at), 'HH:mm')}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default History;
