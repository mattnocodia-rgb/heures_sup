
import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { generateProbatoryPDF } from '../services/pdfService';
import { FileDown, ShieldCheck, Mail, AlertTriangle, Loader2 } from 'lucide-react';

const Export: React.FC = () => {
  const { entries } = useStore();
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExport = async () => {
    if (entries.length === 0) return;
    
    setIsExporting(true);
    setError(null);
    
    try {
      await generateProbatoryPDF(entries);
    } catch (err) {
      console.error(err);
      setError("Désolé, une erreur est survenue lors de la création du PDF. Veuillez réessayer.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleEmailExport = () => {
    const subject = encodeURIComponent("Export Heures sup' - Relevé d'Heures Supplémentaires");
    const body = encodeURIComponent("Veuillez trouver ci-joint mon relevé d'heures supplémentaires généré via l'application Heures sup'.");
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <section className="space-y-4">
        <h2 className="text-xs font-black uppercase text-gray-500 tracking-widest">Exportation Probatoire</h2>
        <div className="brutalist-card bg-white p-6 space-y-4 max-w-2xl mx-auto">
          <div className="flex items-start gap-4 p-4 bg-blue-50 border-2 border-blue-600 text-blue-800 rounded-sm">
             <ShieldCheck size={24} className="flex-shrink-0" />
             <div className="text-xs font-bold leading-tight">
               Ce document PDF contient les hashs cryptographiques SHA-256 de chaque entrée, garantissant l'absence de modification rétroactive. Chaque preuve jointe est également liée de manière immuable.
             </div>
          </div>

          {error && (
            <div className="p-4 bg-red-100 border-2 border-red-600 text-red-700 text-xs font-bold uppercase">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-gray-400 block">Nombre d'entrées</label>
              <div className="text-2xl font-black">{entries.length} Saisies</div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-gray-400 block">Heures Totales</label>
              <div className="text-2xl font-black">{entries.reduce((a,b)=>a+b.hours,0).toFixed(1)}h</div>
            </div>
          </div>

          <button
            onClick={handleExport}
            disabled={entries.length === 0 || isExporting}
            className="w-full brutalist-card brutalist-button bg-black text-white py-4 font-black uppercase flex items-center justify-center gap-2 disabled:bg-gray-400"
          >
            {isExporting ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Génération en cours...
              </>
            ) : (
              <>
                <FileDown size={20} strokeWidth={3} />
                Télécharger le PDF Certifié
              </>
            )}
          </button>
        </div>
      </section>

      <section className="space-y-4 max-w-2xl mx-auto">
        <h2 className="text-xs font-black uppercase text-gray-500 tracking-widest">Aide Juridique</h2>
        <div className="brutalist-card bg-white p-6 space-y-4">
          <div className="flex gap-3 items-start">
            <AlertTriangle className="text-amber-500 flex-shrink-0" size={20} />
            <p className="text-xs font-medium leading-relaxed">
              En cas de litige, la charge de la preuve est partagée. Un relevé quotidien cohérent, horodaté et sécurisé par hashage est un élément probatoire fort devant les instances compétentes (Art. L3171-4 du Code du Travail).
            </p>
          </div>
          <button 
            onClick={handleEmailExport}
            className="w-full border-2 border-black p-3 text-xs font-black uppercase flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
          >
            <Mail size={16} /> Envoyer par Email
          </button>
        </div>
      </section>
    </div>
  );
};

export default Export;
