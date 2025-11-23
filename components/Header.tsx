
import React, { useState } from 'react';
import { BrainIcon, WalletIcon, FlameIcon, CloudIcon, CloudUploadIcon, CloudCheckIcon } from './Icons';
import { ThemeSwitcher } from './ThemeSwitcher';
import { SettingsModal } from './SettingsModal';

type View = 'tasks' | 'budget' | 'habits';

interface HeaderProps {
    view: View;
    setView: (view: View) => void;
    onManualBackup: () => void;
    backupStatus: 'idle' | 'saving' | 'saved' | 'error';
}

export const Header: React.FC<HeaderProps> = ({ view, setView, onManualBackup, backupStatus }) => {
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    
    const navButtonClasses = (buttonView: View) => 
        `flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-colors duration-200 ${
            view === buttonView
                ? 'bg-[--color-primary] text-[--color-text-on-primary]'
                : 'text-[--color-text-secondary] hover:bg-[--color-surface-secondary]'
        }`;

    const renderCloudIcon = () => {
        if (backupStatus === 'saving') return <div className="animate-bounce"><CloudUploadIcon /></div>;
        if (backupStatus === 'saved') return <span className="text-green-500"><CloudCheckIcon /></span>;
        if (backupStatus === 'error') return <span className="text-red-500"><CloudIcon /></span>;
        return <CloudIcon />;
    };

    return (
        <>
            <header className="bg-[--color-surface] shadow-sm sticky top-0 z-40">
                <div className="max-w-7xl mx-auto py-3 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <BrainIcon />
                        <h1 className="text-2xl font-bold text-[--color-text-primary] hidden sm:block">
                            ADHD Manager
                        </h1>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="bg-[--color-surface-secondary] p-1 rounded-full flex items-center hidden md:flex">
                            <button onClick={() => setView('tasks')} className={navButtonClasses('tasks')}>
                                <BrainIcon /> Tasks
                            </button>
                            <button onClick={() => setView('budget')} className={navButtonClasses('budget')}>
                                <WalletIcon /> Budget
                            </button>
                            <button onClick={() => setView('habits')} className={navButtonClasses('habits')}>
                                <FlameIcon /> Habits
                            </button>
                        </div>
                        
                        {/* Mobile Nav Icons (simplified) */}
                        <div className="flex md:hidden bg-[--color-surface-secondary] p-1 rounded-full">
                             <button onClick={() => setView('tasks')} className={`p-2 rounded-full ${view === 'tasks' ? 'bg-[--color-primary] text-white' : 'text-gray-500'}`}><BrainIcon /></button>
                             <button onClick={() => setView('budget')} className={`p-2 rounded-full ${view === 'budget' ? 'bg-[--color-primary] text-white' : 'text-gray-500'}`}><WalletIcon /></button>
                             <button onClick={() => setView('habits')} className={`p-2 rounded-full ${view === 'habits' ? 'bg-[--color-primary] text-white' : 'text-gray-500'}`}><FlameIcon /></button>
                        </div>
                        
                        <button
                            onClick={onManualBackup}
                            className="p-2 text-[--color-text-secondary] hover:bg-[--color-surface-secondary] rounded-full transition-colors"
                            title={backupStatus === 'saved' ? "Synced with Telegram" : "Backup to Telegram"}
                        >
                           {renderCloudIcon()}
                        </button>

                        <ThemeSwitcher />
                        
                        <button 
                            onClick={() => setIsSettingsOpen(true)}
                            className="p-2 text-[--color-text-secondary] hover:text-[--color-primary] hover:bg-[--color-surface-secondary] rounded-full transition-colors"
                            title="Data & Settings"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </button>
                    </div>
                </div>
            </header>
            <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
        </>
    );
};
