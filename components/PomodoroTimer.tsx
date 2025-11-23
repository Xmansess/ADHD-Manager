
import React from 'react';

interface PomodoroTimerProps {
    isActive: boolean;
    timeRemaining: number;
    mode: 'work' | 'break';
    workDuration: number;
    breakDuration: number;
    onToggle: () => void;
    onReset: () => void;
    onDurationChange: (durations: { work?: number; break?: number }) => void;
}


export const PomodoroTimer: React.FC<PomodoroTimerProps> = ({
    isActive,
    timeRemaining,
    mode,
    workDuration,
    breakDuration,
    onToggle,
    onReset,
    onDurationChange
}) => {

    const handleWorkDurationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newDuration = parseInt(e.target.value, 10);
        if (!isNaN(newDuration) && newDuration > 0) {
            onDurationChange({ work: newDuration });
        }
    };

    const handleBreakDurationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newDuration = parseInt(e.target.value, 10);
        if (!isNaN(newDuration) && newDuration > 0) {
            onDurationChange({ break: newDuration });
        }
    };

    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    
    const totalDuration = (mode === 'work' ? workDuration : breakDuration) * 60;
    const progress = totalDuration > 0 ? (totalDuration - timeRemaining) / totalDuration : 0;

    return (
        <div className="flex flex-col items-center gap-6">
            <div className="relative h-48 w-48">
                <svg className="transform -rotate-90" width="100%" height="100%" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="12" className="text-[--color-surface-secondary]"/>
                    <circle
                        cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="12"
                        className="text-[--color-primary]"
                        strokeDasharray={Math.PI * 108}
                        strokeDashoffset={(1 - progress) * (Math.PI * 108)}
                        strokeLinecap="round"
                        style={{transition: 'stroke-dashoffset 1s linear'}}
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-bold">{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}</span>
                    <span className="text-sm uppercase tracking-wider text-[--color-text-secondary]">{mode}</span>
                </div>
            </div>

            <div className={`grid grid-cols-2 gap-4 w-full transition-opacity ${isActive ? 'opacity-50 cursor-not-allowed' : 'opacity-100'}`}>
                <div>
                    <label htmlFor="work-duration" className="block text-center text-sm text-[--color-text-secondary] mb-1">Work</label>
                    <input
                        id="work-duration"
                        type="number"
                        min="1"
                        value={workDuration}
                        onChange={handleWorkDurationChange}
                        disabled={isActive}
                        className="w-full text-center bg-[--color-surface-secondary] rounded-lg p-2 border-2 border-transparent focus:border-[--color-primary] focus:outline-none focus:ring-0 disabled:cursor-not-allowed"
                        aria-label="Work duration in minutes"
                    />
                </div>
                <div>
                    <label htmlFor="break-duration" className="block text-center text-sm text-[--color-text-secondary] mb-1">Break</label>
                    <input
                        id="break-duration"
                        type="number"
                        min="1"
                        value={breakDuration}
                        onChange={handleBreakDurationChange}
                        disabled={isActive}
                        className="w-full text-center bg-[--color-surface-secondary] rounded-lg p-2 border-2 border-transparent focus:border-[--color-primary] focus:outline-none focus:ring-0 disabled:cursor-not-allowed"
                        aria-label="Break duration in minutes"
                    />
                </div>
            </div>

            <div className="flex gap-4">
                <button onClick={onToggle} className="bg-[--color-primary] text-[--color-text-on-primary] font-semibold py-2 px-6 rounded-lg hover:bg-[--color-primary-hover] transition-colors w-32">
                    {isActive ? 'Pause' : `Start ${mode === 'work' ? 'Focus' : 'Break'}`}
                </button>
                <button onClick={onReset} className="bg-[--color-surface-secondary] font-semibold py-2 px-6 rounded-lg hover:bg-[--color-border] transition-colors">
                    Reset
                </button>
            </div>
        </div>
    );
};
