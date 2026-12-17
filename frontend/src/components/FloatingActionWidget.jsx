import React from 'react';
import { Plus } from 'lucide-react';

export default function FloatingActionWidget({ onNewCase }) {
  return (
    <aside
      className="fixed bottom-6 right-6 z-40 flex items-center gap-2 select-none"
      aria-label="Floating quick actions"
    >
      <button
        onClick={onNewCase}
        aria-label="Create new case"
        className="group relative flex items-center gap-2 h-11 px-4 sm:px-5 rounded-full text-[13px] font-bold text-white shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-xl"
        style={{
          background: 'linear-gradient(135deg, #1769FF 0%, #2F80FF 55%, #31D6D0 100%)',
          boxShadow: '0 10px 30px rgba(99, 102, 241, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.35)',
        }}
      >
        <Plus className="w-4 h-4 transition-transform duration-200 group-hover:rotate-90" strokeWidth={2.5} />
        <span className="tracking-wide">New Case</span>
        <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping ml-0.5" />
      </button>
    </aside>
  );
}

