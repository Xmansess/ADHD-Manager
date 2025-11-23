
import React, { useState, useEffect } from 'react';
import { BudgetPlan, Currency } from '../types';
import { formatCurrency, getCurrencySymbol } from './BudgetTracker';

interface BudgetPlanningProps {
    plan: BudgetPlan;
    categories: string[];
    onPlanChange: (newPlan: BudgetPlan) => void;
    currency: Currency;
    onAddCategory: (category: string) => void;
}

export const BudgetPlanning: React.FC<BudgetPlanningProps> = ({ plan, categories, onPlanChange, currency, onAddCategory }) => {
    const [localPlan, setLocalPlan] = useState(plan);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [isAddingCategory, setIsAddingCategory] = useState(false);

    useEffect(() => {
        setLocalPlan(plan);
    }, [plan]);

    const handleChange = (category: string, value: string) => {
        const amount = parseFloat(value) || 0;
        setLocalPlan(prev => ({...prev, [category]: amount }));
    };

    const handleBlur = () => {
        onPlanChange(localPlan);
    };

    const handleAddNewCategory = () => {
        if (newCategoryName.trim()) {
            onAddCategory(newCategoryName.trim());
            setNewCategoryName('');
            setIsAddingCategory(false);
        }
    };

    const getDaysInMonth = () => {
        const date = new Date();
        return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    };

    return (
        <div className="bg-[--color-surface] p-6 rounded-xl shadow-md">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-[--color-text-primary]">Plan Your Spending</h3>
            </div>
            <div className="space-y-6">
                {categories.map(category => {
                    const isDaily = category === 'Food'; // Keep legacy special treatment for Food
                    const monthlyTotal = isDaily ? (localPlan[category] || 0) * getDaysInMonth() : (localPlan[category] || 0);

                    return (
                        <div key={category} className="group">
                            <label htmlFor={`plan-${category}`} className="block text-sm font-medium text-[--color-text-secondary]">{category} {isDaily && '(per day)'}</label>
                            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 mt-1">
                                <span className="text-lg font-semibold text-[--color-text-primary] px-3 min-w-[3.5rem] flex-shrink-0 bg-[--color-surface-secondary] rounded-lg h-[40px] flex items-center justify-center text-center">
                                    {getCurrencySymbol(currency)}
                                </span>
                                <input
                                    id={`plan-${category}`}
                                    type="number"
                                    value={localPlan[category] || ''}
                                    onChange={(e) => handleChange(category, e.target.value)}
                                    onBlur={handleBlur}
                                    placeholder="0.00"
                                    className="flex-grow min-w-[120px] h-[40px] bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-3 py-1.5 border-2 border-transparent focus:border-[--color-primary] focus:outline-none focus:ring-0 transition-colors"
                                    min="0"
                                    step="0.01"
                                />
                                <div className="w-full sm:w-auto sm:min-w-[6rem] text-left sm:text-right flex-shrink-0 sm:ml-auto">
                                     <p className="text-sm text-[--color-text-secondary] truncate" title={`${formatCurrency(monthlyTotal, currency)} / month`}>
                                        ~{formatCurrency(monthlyTotal, currency).replace(/\.\d+$/, '')}/mo
                                    </p>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="mt-6 pt-4 border-t border-[--color-border]">
                {isAddingCategory ? (
                    <div className="flex gap-2 items-center animate-fade-in">
                        <input 
                            type="text" 
                            value={newCategoryName}
                            onChange={(e) => setNewCategoryName(e.target.value)}
                            placeholder="New category name"
                            className="flex-grow bg-[--color-surface-secondary] text-[--color-text-primary] text-sm rounded-lg px-3 py-2 border-none focus:ring-2 focus:ring-[--color-primary]"
                            autoFocus
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') handleAddNewCategory();
                                if (e.key === 'Escape') setIsAddingCategory(false);
                            }}
                        />
                        <button 
                            onClick={handleAddNewCategory}
                            className="bg-[--color-primary] text-[--color-text-on-primary] p-2 rounded-lg hover:bg-[--color-primary-hover]"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                        </button>
                        <button 
                            onClick={() => setIsAddingCategory(false)}
                            className="bg-[--color-surface-secondary] text-[--color-text-secondary] p-2 rounded-lg hover:bg-[--color-border]"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                        </button>
                    </div>
                ) : (
                     <button 
                        onClick={() => setIsAddingCategory(true)}
                        className="w-full text-sm text-[--color-text-secondary] hover:text-[--color-primary] flex items-center justify-center gap-1 py-2 border border-dashed border-[--color-border] rounded-lg hover:border-[--color-primary] transition-all"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add Category
                    </button>
                )}
            </div>
        </div>
    );
};