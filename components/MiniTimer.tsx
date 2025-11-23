import React from 'react';

interface MiniTimerProps {
  timeRemaining: number;
  mode: 'work' | 'break';
  isActive: boolean;
  onClick: () => void;
}

export const MiniTimer: React.FC<MiniTimerProps> = ({ timeRemaining, mode, isActive, onClick }) => {
    const minutes = String(Math.floor(timeRemaining / 60)).padStart(2, '0');
    const seconds = String(timeRemaining % 60).padStart(2, '0');

    // If active, show timer. If inactive, show "Start [Next Phase]" button
    return (
        <button
            onClick={onClick}
            className={`fixed top-auto bottom-6 left-6 z-50 bg-[--color-surface] shadow-xl rounded-full px-4 py-2 flex items-center gap-3 cursor-pointer hover:scale-105 transition-all animate-fade-in border border-[--color-border] ${!isActive ? 'ring-2 ring-[--color-primary] ring-offset-2 ring-offset-[--color-background]' : ''}`}
            aria-label={`Timer ${isActive ? 'active' : 'paused'} for ${mode}. Time remaining: ${minutes}:${seconds}. Click to ${isActive ? 'view task' : 'start timer'}.`}
        >
            <div className={`w-3 h-3 rounded-full ${mode === 'work' ? 'bg-[--color-primary]' : 'bg-[--color-success]'} ${isActive ? 'animate-pulse' : ''}`}></div>
            
            {isActive ? (
                <span className="font-mono font-semibold text-lg text-[--color-text-primary]">
                    {minutes}:{seconds}
                </span>
            ) : (
                 <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-lg text-[--color-text-primary]">
                        {minutes}:{seconds}
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wide text-[--color-primary] border-l border-[--color-border] pl-2">
                        Start {mode}
                    </span>
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-[--color-primary]" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                    </svg>
                </div>
            )}
        </button>
    );
};