
import React from 'react';
import { Page } from '../types';
import { Clock, History, FileDown, ShieldCheck, HelpCircle } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: Page;
  setPage: (page: Page) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentPage, setPage }) => {
  const navItems = [
    { id: Page.HOME, label: 'Saisie', icon: Clock },
    { id: Page.HISTORY, label: 'Historique', icon: History },
    { id: Page.EXPORT, label: 'Export', icon: FileDown },
    { id: Page.ADVISOR, label: 'IA Legal', icon: HelpCircle },
  ];

  return (
    <div className="min-h-screen bg-[#f8f8f8] text-black">
      {/* Container with responsive max-width */}
      <div className="max-w-6xl mx-auto border-x-2 border-black min-h-screen relative shadow-2xl bg-white lg:flex">
        
        {/* Desktop Sidebar Nav */}
        <aside className="hidden lg:flex flex-col w-64 border-r-2 border-black sticky top-0 h-screen">
          <div className="p-6 border-b-2 border-black">
            <h1 className="text-2xl font-black tracking-tight uppercase">Heures sup'</h1>
            <p className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
              <ShieldCheck size={12} className="text-blue-600" /> Preuve Cryptographique
            </p>
          </div>
          <nav className="flex-1 py-6 flex flex-col gap-2 px-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setPage(item.id)}
                  className={`flex items-center gap-3 p-4 border-2 transition-all font-black uppercase text-sm ${
                    isActive 
                      ? 'bg-blue-600 text-white border-black translate-x-1 translate-y-1 shadow-none' 
                      : 'bg-white border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none'
                  }`}
                >
                  <Icon size={20} />
                  {item.label}
                </button>
              );
            })}
          </nav>
          <div className="p-6 mt-auto">
            <div className="bg-black text-white px-3 py-1 text-xs font-bold rounded-sm text-center">
              MVP v2.1
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col">
          {/* Mobile/Tablet Header */}
          <header className="p-6 border-b-2 border-black bg-white lg:hidden sticky top-0 z-50 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-black tracking-tight uppercase">Heures sup'</h1>
              <p className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <ShieldCheck size={12} className="text-blue-600" /> Preuve Cryptographique
              </p>
            </div>
            <div className="bg-black text-white px-3 py-1 text-xs font-bold rounded-sm">
              MVP v2.1
            </div>
          </header>

          <main className="p-4 md:p-10 pb-24 lg:pb-10 flex-1 overflow-y-auto">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 w-full bg-white border-t-4 border-black grid grid-cols-4 z-50 h-20 shadow-[0_-4px_10px_rgba(0,0,0,0.1)]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className={`flex flex-col items-center justify-center gap-1 transition-all ${
                isActive ? 'bg-blue-600 text-white' : 'hover:bg-gray-100 text-black'
              }`}
            >
              <Icon size={24} strokeWidth={isActive ? 3 : 2} />
              <span className="text-[10px] font-extrabold uppercase">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default Layout;
