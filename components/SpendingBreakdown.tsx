import React, { useMemo } from 'react';
import { Transaction, BudgetPlan, Currency } from '../types';
import { FoodIcon, HomeIcon, ClothesIcon, EntertainmentIcon, TrashIcon, GiftIcon, TagIcon } from './Icons';
import { formatCurrency } from './BudgetTracker';

interface SpendingBreakdownProps {
    plan: BudgetPlan;
    transactions: Transaction[];
    onDeleteTransaction: (transactionId: string) => void;
    currency: Currency;
    categories: string[];
}

// Legacy map for default icons/colors
const defaultCategoryDetails: Record<string, { icon: React.FC; color: string }> = {
    'Food': { icon: FoodIcon, color: 'bg-emerald-500' },
    'Home': { icon: HomeIcon, color: 'bg-sky-500' },
    'Clothes': { icon: ClothesIcon, color: 'bg-violet-500' },
    'Entertainment': { icon: EntertainmentIcon, color: 'bg-amber-500' },
    'Money to Parents': { icon: GiftIcon, color: 'bg-rose-500' },
};

const getCategoryDetails = (category: string) => {
    if (defaultCategoryDetails[category]) {
        return defaultCategoryDetails[category];
    }
    // Fallback for custom categories
    return { icon: TagIcon, color: 'bg-gray-500' };
};

const getDaysInMonth = () => {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
};


export const SpendingBreakdown: React.FC<SpendingBreakdownProps> = ({ plan, transactions, onDeleteTransaction, currency, categories }) => {

    const monthlySpending = useMemo(() => {
        const spending: Record<string, { total: number; transactions: Transaction[] }> = {};
        
        // Initialize all categories
        categories.forEach(cat => {
            spending[cat] = { total: 0, transactions: [] };
        });

        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();

        for (const t of transactions) {
            const tDate = new Date(t.date);
            if (tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear) {
                // Handle case where transaction category was deleted but transaction exists
                if (!spending[t.category]) {
                    spending[t.category] = { total: 0, transactions: [] };
                }
                spending[t.category].total += t.amount;
                spending[t.category].transactions.push(t);
            }
        }
        return spending;
    }, [transactions, categories]);

    // Combine plan keys and active categories to ensure everything is shown
    const allCategories = Array.from(new Set([...categories, ...Object.keys(monthlySpending)]));

    // Calculate Grand Totals
    const totalPlanned = allCategories.reduce<number>((acc, category) => {
        const amount = category === 'Food' ? (plan[category] || 0) * getDaysInMonth() : (plan[category] || 0);
        return acc + amount;
    }, 0);

    const totalActual = Object.values(monthlySpending).reduce<number>((acc, data) => acc + data.total, 0);
    const totalPercentage = totalPlanned > 0 ? (totalActual / totalPlanned) * 100 : 0;
    const remaining = Math.max(0, totalPlanned - totalActual);

    return (
        <div className="bg-[--color-surface] p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-bold text-[--color-text-primary] mb-4">This Month's Spending</h3>
            <div className="space-y-6">
                {allCategories.map(category => {
                    const plannedAmount = category === 'Food' ? (plan[category] || 0) * getDaysInMonth() : (plan[category] || 0);
                    const actualAmount = monthlySpending[category]?.total || 0;
                    const percentage = plannedAmount > 0 ? (actualAmount / plannedAmount) * 100 : 0;
                    const details = getCategoryDetails(category);
                    const Icon = details.icon;
                    const recentTransactions = monthlySpending[category]?.transactions || [];

                    return (
                        <div key={category}>
                            <div className="flex items-center gap-3 mb-2">
                                <div className={`p-1.5 rounded-full ${details.color}/20 text-white`}>
                                    <Icon />
                                </div>
                                <h4 className="font-bold text-lg text-[--color-text-primary]">{category}</h4>
                            </div>
                            <div className="flex justify-between items-baseline mb-1">
                                <span className="text-sm font-semibold text-[--color-primary]">{formatCurrency(actualAmount, currency)}</span>
                                <span className="text-xs text-[--color-text-secondary]">Budget: {formatCurrency(plannedAmount, currency)}</span>
                            </div>
                            <div className="w-full bg-[--color-surface-secondary] rounded-full h-2.5">
                                <div className={`${details.color} h-2.5 rounded-full`} style={{ width: `${Math.min(percentage, 100)}%` }}></div>
                            </div>
                            {recentTransactions.length > 0 && (
                                <div className="mt-3 space-y-1">
                                    {recentTransactions.slice(0, 3).map(t => (
                                         <div key={t.id} className="flex justify-between items-center bg-[--color-surface-secondary]/50 p-1.5 rounded-md group text-xs">
                                            <span className="text-[--color-text-secondary] flex-1 truncate pr-2">{t.description}</span>
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold text-[--color-text-primary]">{formatCurrency(t.amount, currency)}</span>
                                                <button onClick={() => onDeleteTransaction(t.id)} className="text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100" aria-label="Delete transaction">
                                                    <TrashIcon />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}

                {/* Total Summary Section */}
                <div className="mt-8 pt-6 border-t-2 border-[--color-border]">
                    <h4 className="font-bold text-lg text-[--color-text-primary] mb-4">Monthly Summary</h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                         <div className="bg-[--color-surface-secondary]/30 p-3 rounded-lg border border-[--color-border]">
                            <p className="text-xs font-medium text-[--color-text-secondary] uppercase tracking-wider mb-1">Total Planned</p>
                            <p className="text-xl font-bold text-[--color-text-primary]">{formatCurrency(totalPlanned, currency)}</p>
                         </div>
                         
                         <div className="bg-[--color-surface-secondary]/30 p-3 rounded-lg border border-[--color-border]">
                            <p className="text-xs font-medium text-[--color-text-secondary] uppercase tracking-wider mb-1">Total Spent</p>
                            <p className={`text-xl font-bold ${totalActual > totalPlanned ? 'text-red-500' : 'text-[--color-primary]'}`}>
                                {formatCurrency(totalActual, currency)}
                            </p>
                         </div>

                         <div className="bg-[--color-surface-secondary]/30 p-3 rounded-lg border border-[--color-border]">
                            <p className="text-xs font-medium text-[--color-text-secondary] uppercase tracking-wider mb-1">Remaining</p>
                            <p className={`text-xl font-bold ${remaining <= 0 && totalPlanned > 0 ? 'text-red-500' : 'text-[--color-success]'}`}>
                                {formatCurrency(remaining, currency)}
                            </p>
                         </div>
                    </div>

                    <div className="w-full bg-[--color-surface-secondary] rounded-full h-4 overflow-hidden">
                         <div 
                            className={`h-4 rounded-full transition-all duration-500 ${totalActual > totalPlanned ? 'bg-red-500' : 'bg-[--color-primary]'}`} 
                            style={{ width: `${Math.min(totalPercentage, 100)}%` }}
                        ></div>
                    </div>
                    {totalActual > totalPlanned && (
                         <p className="text-xs text-red-500 mt-1 font-medium text-right">
                             You are {formatCurrency(totalActual - totalPlanned, currency)} over budget!
                         </p>
                    )}
                </div>
            </div>
        </div>
    );
};