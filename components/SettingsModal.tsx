import React, { useRef } from 'react';
import { XIcon } from './Icons';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    if (!isOpen) return null;

    const handleExport = () => {
        const data = {
            tasks: localStorage.getItem('adhdManagerTasks'),
            statuses: localStorage.getItem('adhdManagerStatuses'),
            budgetState: localStorage.getItem('adhdManagerBudgetState'),
            transactions: localStorage.getItem('adhdManagerTransactions'),
            habits: localStorage.getItem('adhdManagerHabits'),
            habitCompletions: localStorage.getItem('adhdManagerHabitCompletions'),
            theme: localStorage.getItem('adhdManagerTheme'),
            timestamp: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `adhd-manager-backup-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const json = event.target?.result as string;
                const data = JSON.parse(json);

                if (window.confirm("This will overwrite your current data with the backup. Are you sure?")) {
                    if (data.tasks) localStorage.setItem('adhdManagerTasks', data.tasks);
                    if (data.statuses) localStorage.setItem('adhdManagerStatuses', data.statuses);
                    if (data.budgetState) localStorage.setItem('adhdManagerBudgetState', data.budgetState);
                    if (data.transactions) localStorage.setItem('adhdManagerTransactions', data.transactions);
                    if (data.habits) localStorage.setItem('adhdManagerHabits', data.habits);
                    if (data.habitCompletions) localStorage.setItem('adhdManagerHabitCompletions', data.habitCompletions);
                    if (data.theme) localStorage.setItem('adhdManagerTheme', data.theme);
                    
                    alert("Data imported successfully! The page will now reload.");
                    window.location.reload();
                }
            } catch (error) {
                alert("Failed to import data. Invalid file format.");
                console.error(error);
            }
        };
        reader.readAsText(file);
    };

    return (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
            <div className="bg-[--color-surface] p-8 rounded-2xl shadow-2xl max-w-md w-full mx-4" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-[--color-text-primary]">Data & Settings</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-[--color-text-primary]">
                        <XIcon />
                    </button>
                </div>

                <div className="space-y-6">
                    <div className="bg-[--color-surface-secondary] p-4 rounded-xl">
                        <h3 className="font-semibold text-[--color-text-primary] mb-2">Backup Your Data</h3>
                        <p className="text-sm text-[--color-text-secondary] mb-4">
                            Save a copy of your tasks, budget, and habits to your computer. Useful if you want to switch devices or ensure your data is safe.
                        </p>
                        <div className="flex gap-3">
                            <button 
                                onClick={handleExport}
                                className="flex-1 bg-[--color-primary] text-[--color-text-on-primary] font-semibold py-2 px-4 rounded-lg hover:bg-[--color-primary-hover] transition-colors flex items-center justify-center gap-2"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                                Export Data
                            </button>
                            <button 
                                onClick={handleImportClick}
                                className="flex-1 bg-[--color-surface] border border-[--color-border] text-[--color-text-primary] font-semibold py-2 px-4 rounded-lg hover:bg-[--color-surface-secondary] transition-colors flex items-center justify-center gap-2"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                </svg>
                                Import Data
                            </button>
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                onChange={handleFileChange} 
                                accept=".json" 
                                className="hidden" 
                            />
                        </div>
                    </div>

                    <div className="text-xs text-[--color-text-secondary] text-center">
                        Your data is currently stored in your browser's Local Storage. 
                        Clearing browser cache will remove it unless you have a backup.
                    </div>
                </div>
            </div>
        </div>
    );
};