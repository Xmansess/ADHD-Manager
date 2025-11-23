
import React, { useState } from 'react';
import { Transaction, Currency } from '../types';
import { getCurrencySymbol } from './BudgetTracker';

interface AddExpenseFormProps {
    onAddTransaction: (transaction: Omit<Transaction, 'id' | 'date'>) => void;
    currency: Currency;
    categories: string[];
}

export const AddExpenseForm: React.FC<AddExpenseFormProps> = ({ onAddTransaction, currency, categories }) => {
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState<string>(categories[0] || '');

    // Update selected category if categories prop changes and current selection is invalid
    React.useEffect(() => {
        if (!categories.includes(category) && categories.length > 0) {
            setCategory(categories[0]);
        }
    }, [categories, category]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const numericAmount = parseFloat(amount);
        if (description.trim() && !isNaN(numericAmount) && numericAmount > 0 && category) {
            onAddTransaction({ description, amount: numericAmount, category });
            setDescription('');
            setAmount('');
            // Don't reset category, easier for multiple entries
        }
    };

    return (
        <div className="bg-[--color-surface] p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-bold text-[--color-text-primary] mb-4">Add Expense</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-[--color-text-secondary]">Description</label>
                    <input
                        id="description"
                        type="text"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="e.g., Coffee"
                        className="mt-1 w-full bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-4 py-2 border-2 border-transparent focus:border-[--color-primary] focus:outline-none focus:ring-0 transition-colors"
                        required
                    />
                </div>
                <div>
                    <label htmlFor="amount" className="block text-sm font-medium text-[--color-text-secondary]">Amount ({getCurrencySymbol(currency)})</label>
                    <input
                        id="amount"
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.00"
                        className="mt-1 w-full bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-4 py-2 border-2 border-transparent focus:border-[--color-primary] focus:outline-none focus:ring-0 transition-colors"
                        required
                        min="0.01"
                        step="0.01"
                    />
                </div>
                <div>
                    <label htmlFor="category" className="block text-sm font-medium text-[--color-text-secondary]">Category</label>
                    <select
                        id="category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="mt-1 w-full bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-4 py-2 border-2 border-transparent focus:border-[--color-primary] focus:outline-none focus:ring-0 transition-colors"
                    >
                        {categories.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                </div>
                <button
                    type="submit"
                    className="w-full bg-[--color-primary] text-[--color-text-on-primary] font-semibold py-2.5 px-5 rounded-lg hover:bg-[--color-primary-hover] focus:outline-none focus:ring-2 focus:ring-[--color-primary] focus:ring-opacity-50 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                    disabled={!description.trim() || !amount}
                >
                    Add Expense
                </button>
            </form>
        </div>
    );
};
