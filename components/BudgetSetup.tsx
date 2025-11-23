import React, { useState } from 'react';
import { IncomeSettings, Currency } from '../types';
import { supportedCurrencies } from './BudgetTracker';

interface BudgetSetupProps {
    onSetupComplete: (initialBalance: number, income: IncomeSettings, currency: Currency) => void;
}

export const BudgetSetup: React.FC<BudgetSetupProps> = ({ onSetupComplete }) => {
    const [initialBalance, setInitialBalance] = useState('');
    const [incomeAmount, setIncomeAmount] = useState('');
    const [incomeDay, setIncomeDay] = useState('1');
    const [currency, setCurrency] = useState<Currency>('USD');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const balance = parseFloat(initialBalance) || 0;
        const income: IncomeSettings = {
            amount: parseFloat(incomeAmount) || 0,
            dayOfMonth: parseInt(incomeDay, 10) || 1,
        };
        onSetupComplete(balance, income, currency);
    };

    return (
        <div className="max-w-md mx-auto mt-10 bg-[--color-surface] p-8 rounded-xl shadow-lg animate-fade-in">
            <h2 className="text-2xl font-bold text-center text-[--color-text-primary] mb-2">Welcome!</h2>
            <p className="text-center text-[--color-text-secondary] mb-6">Let's set up your budget for the first time.</p>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="initial-balance" className="block text-sm font-medium text-[--color-text-secondary]">Current Available Balance</label>
                    <input
                        id="initial-balance"
                        type="number"
                        value={initialBalance}
                        onChange={(e) => setInitialBalance(e.target.value)}
                        placeholder="100.00"
                        className="mt-1 w-full bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-4 py-2 border-2 border-transparent focus:border-[--color-primary] focus:outline-none focus:ring-0 transition-colors"
                        min="0"
                        step="0.01"
                    />
                </div>
                 <div>
                    <label htmlFor="currency" className="block text-sm font-medium text-[--color-text-secondary]">Currency</label>
                    <select
                        id="currency"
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
                    <label htmlFor="income-amount" className="block text-sm font-medium text-[--color-text-secondary]">Monthly Income</label>
                    <input
                        id="income-amount"
                        type="number"
                        value={incomeAmount}
                        onChange={(e) => setIncomeAmount(e.target.value)}
                        placeholder="2000.00"
                        className="mt-1 w-full bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-4 py-2 border-2 border-transparent focus:border-[--color-primary] focus:outline-none focus:ring-0 transition-colors"
                        required
                        min="0"
                        step="0.01"
                    />
                </div>
                <div>
                    <label htmlFor="income-day" className="block text-sm font-medium text-[--color-text-secondary]">Income Day of Month</label>
                    <input
                        id="income-day"
                        type="number"
                        value={incomeDay}
                        onChange={(e) => setIncomeDay(e.target.value)}
                        className="mt-1 w-full bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-4 py-2 border-2 border-transparent focus:border-[--color-primary] focus:outline-none focus:ring-0 transition-colors"
                        required
                        min="1"
                        max="31"
                    />
                </div>
                <button
                    type="submit"
                    className="w-full mt-4 bg-[--color-primary] text-[--color-text-on-primary] font-semibold py-2.5 px-5 rounded-lg hover:bg-[--color-primary-hover] focus:outline-none focus:ring-2 focus:ring-[--color-primary] focus:ring-opacity-50 transition-colors"
                >
                    Start Budgeting
                </button>
            </form>
        </div>
    );
};