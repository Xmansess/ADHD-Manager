import React, { useState } from 'react';

interface AddColumnProps {
    onAddColumn: (name: string) => void;
}

export const AddColumn: React.FC<AddColumnProps> = ({ onAddColumn }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [columnName, setColumnName] = useState('');

    const handleAdd = () => {
        if (columnName.trim()) {
            onAddColumn(columnName.trim());
            setColumnName('');
            setIsAdding(false);
        }
    };
    
    const handleCancel = () => {
        setColumnName('');
        setIsAdding(false);
    }

    if (!isAdding) {
        return (
            <button
                onClick={() => setIsAdding(true)}
                className="w-full h-16 flex items-center justify-center bg-[--color-surface-secondary]/30 text-[--color-text-secondary] hover:bg-[--color-surface-secondary]/70 rounded-xl border-2 border-dashed border-[--color-border] hover:border-[--color-primary] transition-all"
            >
                <span className="text-2xl mr-2">+</span> Add New Column
            </button>
        );
    }

    return (
        <div className="bg-[--color-surface] p-4 rounded-xl shadow-md space-y-3 animate-fade-in">
            <input
                type="text"
                value={columnName}
                onChange={(e) => setColumnName(e.target.value)}
                placeholder="New column name..."
                className="w-full bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-4 py-2 border-2 border-transparent focus:border-[--color-primary] focus:outline-none focus:ring-0"
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            />
            <div className="flex items-center gap-2">
                <button
                    onClick={handleAdd}
                    className="flex-grow bg-[--color-primary] text-[--color-text-on-primary] font-semibold py-2 px-4 rounded-lg hover:bg-[--color-primary-hover] transition-colors disabled:opacity-50"
                    disabled={!columnName.trim()}
                >
                    Add
                </button>
                <button
                    onClick={handleCancel}
                    className="p-2 text-[--color-text-secondary] hover:bg-[--color-surface-secondary] rounded-md"
                    aria-label="Cancel adding column"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </div>
        </div>
    );
};