
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Send, Bot, User, Loader2 } from 'lucide-react';

const Advisor: React.FC = () => {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([
    { role: 'ai', text: "Bonjour ! Je suis Sup'IA. Je peux répondre à vos questions sur les heures supplémentaires et la valeur juridique de vos preuves. Que voulez-vous savoir sur vos droits ?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const chat = ai.chats.create({
        model: 'gemini-3-pro-preview',
        config: {
          systemInstruction: "Tu es un assistant juridique spécialisé en droit du travail français. Ton rôle est d'informer sur les règles des heures supplémentaires (contingent annuel, majoration, repos compensateur). Tu expliques comment l'application 'Heures sup'' sécurise les preuves via une 'hash chain' SHA-256, rendant les relevés non-falsifiables et plus probants en justice (Art. L3171-4). Ne mentionne pas de cabinets d'avocats spécifiques, reste neutre et informatif.",
        },
        history: messages.map(m => ({
          role: m.role === 'ai' ? 'model' : 'user',
          parts: [{ text: m.text }]
        }))
      });

      const response = await chat.sendMessage({ message: userMsg });

      setMessages(prev => [...prev, { role: 'ai', text: response.text || "Désolé, je ne peux pas répondre pour le moment." }]);
    } catch (error) {
      console.error("Gemini Advisor Error:", error);
      setMessages(prev => [...prev, { role: 'ai', text: "Une erreur est survenue lors de la communication avec l'IA." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-14rem)] lg:h-[calc(100vh-10rem)] animate-in fade-in duration-500 max-w-4xl mx-auto w-full">
      <h2 className="text-xs font-black uppercase text-gray-500 tracking-widest mb-4">Conseiller Sup'IA</h2>
      
      <div className="flex-1 overflow-y-auto brutalist-card bg-white p-4 space-y-4 mb-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3 border-2 border-black rounded-sm text-sm font-medium ${
              m.role === 'user' ? 'bg-blue-100' : 'bg-gray-50'
            }`}>
              <div className="flex items-center gap-1 mb-1 opacity-50">
                {m.role === 'user' ? <User size={12} /> : <Bot size={12} />}
                <span className="text-[10px] font-black uppercase">{m.role}</span>
              </div>
              <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-50 p-3 border-2 border-black rounded-sm animate-pulse flex items-center gap-2">
              <Loader2 className="animate-spin" size={16} />
              <span className="text-xs font-black uppercase">Réflexion...</span>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Posez votre question sur vos droits..."
          className="flex-1 brutalist-card px-4 py-3 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-bold"
        />
        <button
          onClick={handleSend}
          disabled={loading}
          className="brutalist-card brutalist-button bg-blue-600 text-white p-4 disabled:bg-gray-400"
        >
          <Send size={20} strokeWidth={3} />
        </button>
      </div>
    </div>
  );
};

export default Advisor;
