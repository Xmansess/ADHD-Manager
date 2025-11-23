import React from 'react';
import { PencilIcon } from './Icons';
import { Currency } from '../types';
import { formatCurrency } from './BudgetTracker';

interface BudgetDashboardProps {
    currentBalance: number;
    totalSavings: number;
    currency: Currency;
    onEdit: () => void;
}

export const BudgetDashboard: React.FC<BudgetDashboardProps> = ({ currentBalance, totalSavings, currency, onEdit }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[--color-surface] p-6 rounded-xl shadow-md relative">
                <h3 className="text-md font-semibold text-[--color-text-secondary] mb-2">Current Balance</h3>
                <p className="text-4xl font-bold text-[--color-primary]">{formatCurrency(currentBalance, currency)}</p>
                 <p className="text-sm text-[--color-text-secondary] mt-1">Money available to spend</p>
                 <button 
                    onClick={onEdit}
                    className="absolute top-4 right-4 p-2 rounded-full text-[--color-text-secondary] hover:bg-[--color-surface-secondary] hover:text-[--color-text-primary] transition-colors"
                    aria-label="Edit budget settings"
                >
                    <PencilIcon />
                </button>
            </div>
            <div className="bg-[--color-surface] p-6 rounded-xl shadow-md">
                <h3 className="text-md font-semibold text-[--color-text-secondary] mb-2">Total Savings</h3>
                <p className="text-4xl font-bold text-[--color-success]">{formatCurrency(totalSavings, currency)}</p>
                <p className="text-sm text-[--color-text-secondary] mt-1">Money accumulated over time</p>
            </div>
        </div>
    );
};