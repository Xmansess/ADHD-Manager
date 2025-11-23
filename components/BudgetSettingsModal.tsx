import React, { useState, useEffect } from 'react';
import { BudgetState, IncomeSettings, Currency } from '../types';
import { supportedCurrencies, getCurrencySymbol } from './BudgetTracker';

interface BudgetSettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    budgetState: BudgetState;
    onSave: (newSettings: {
        currentBalance: number;
        totalSavings: number;
        income: IncomeSettings;
        currency: Currency;
    }) => void;
}

export const BudgetSettingsModal: React.FC<BudgetSettingsModalProps> = ({ isOpen, onClose, budgetState, onSave }) => {
    const [currentBalance, setCurrentBalance] = useState(String(budgetState.currentBalance));
    const [totalSavings, setTotalSavings] = useState(String(budgetState.totalSavings));
    const [incomeAmount, setIncomeAmount] = useState(String(budgetState.income.amount));
    const [incomeDay, setIncomeDay] = useState(String(budgetState.income.dayOfMonth));
    const [currency, setCurrency] = useState<Currency>(budgetState.currency);

    useEffect(() => {
        if (isOpen) {
            setCurrentBalance(String(budgetState.currentBalance));
            setTotalSavings(String(budgetState.totalSavings));
            setIncomeAmount(String(budgetState.income.amount));
            setIncomeDay(String(budgetState.income.dayOfMonth));
            setCurrency(budgetState.currency);
        }
    }, [isOpen, budgetState]);

    if (!isOpen) return null;

    const handleSave = () => {
        const newSettings = {
            currentBalance: parseFloat(currentBalance) || 0,
            totalSavings: parseFloat(totalSavings) || 0,
            income: {
                amount: parseFloat(incomeAmount) || 0,
                dayOfMonth: parseInt(incomeDay, 10) || 1,
            },
            currency: currency,
        };
        onSave(newSettings);
    };

    const currentSymbol = getCurrencySymbol(currency);

    return (
        <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in"
            onClick={onClose}
        >
            <div
                className="bg-[--color-surface] rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className="text-2xl font-bold text-center text-[--color-text-primary] mb-6">Edit Budget Settings</h2>
                <div className="space-y-4">
                     <div>
                        <label htmlFor="edit-currency" className="block text-sm font-medium text-[--color-text-secondary]">Currency</label>
                        <select
                            id="edit-currency"
                            value={currency}
                            onChange={(e) => setCurrency(e.target.value as Currency)}
                            className="mt-1 w-full bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-4 py-2 border-2 border-transparent focus:border-[--color-primary] focus:outline-none focus:ring-0 transition-colors"
                        >
                            {supportedCurrencies.map(c => (
                                <option key={c.code} value={c.code}>{c.name} ({c.code})</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="edit-current-balance" className="block text-sm font-medium text-[--color-text-secondary]">Current Balance ({currentSymbol})</label>
                        <input
                            id="edit-current-balance"
                            type="number"
                            value={currentBalance}
                            onChange={(e) => setCurrentBalance(e.target.value)}
                            className="mt-1 w-full bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-4 py-2 border-2 border-transparent focus:border-[--color-primary] focus:outline-none focus:ring-0 transition-colors"
                            min="0" step="0.01"
                        />
                    </div>
                    <div>
                        <label htmlFor="edit-total-savings" className="block text-sm font-medium text-[--color-text-secondary]">Total Savings ({currentSymbol})</label>
                        <input
                            id="edit-total-savings"
                            type="number"
                            value={totalSavings}
                            onChange={(e) => setTotalSavings(e.target.value)}
                            className="mt-1 w-full bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-4 py-2 border-2 border-transparent focus:border-[--color-primary] focus:outline-none focus:ring-0 transition-colors"
                             min="0" step="0.01"
                        />
                    </div>
                    <div>
                        <label htmlFor="edit-income-amount" className="block text-sm font-medium text-[--color-text-secondary]">Monthly Income ({currentSymbol})</label>
                        <input
                            id="edit-income-amount"
                            type="number"
                            value={incomeAmount}
                            onChange={(e) => setIncomeAmount(e.target.value)}
                            className="mt-1 w-full bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-4 py-2 border-2 border-transparent focus:border-[--color-primary] focus:outline-none focus:ring-0 transition-colors"
                             min="0" step="0.01"
                        />
                    </div>
                    <div>
                        <label htmlFor="edit-income-day" className="block text-sm font-medium text-[--color-text-secondary]">Income Day of Month</label>
                        <input
                            id="edit-income-day"
                            type="number"
                            value={incomeDay}
                            onChange={(e) => setIncomeDay(e.target.value)}
                            className="mt-1 w-full bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-4 py-2 border-2 border-transparent focus:border-[--color-primary] focus:outline-none focus:ring-0 transition-colors"
                            min="1" max="31"
                        />
                    </div>
                </div>
                <div className="mt-8 flex justify-end gap-4">
                     <button
                        onClick={onClose}
                        className="bg-[--color-surface-secondary] font-semibold py-2 px-6 rounded-lg hover:bg-[--color-border] transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        className="bg-[--color-primary] text-[--color-text-on-primary] font-semibold py-2 px-6 rounded-lg hover:bg-[--color-primary-hover] transition-colors"
                    >
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
};