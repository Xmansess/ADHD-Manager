
import React, { useState, useEffect } from 'react';
import { Transaction, BudgetState, BudgetPlan, IncomeSettings, Currency, DEFAULT_CATEGORIES } from '../types';
import { AddExpenseForm } from './AddExpenseForm';
import { BudgetSetup } from './BudgetSetup';
import { BudgetDashboard } from './BudgetDashboard';
import { BudgetPlanning } from './BudgetPlanning';
import { SpendingBreakdown } from './SpendingBreakdown';
import { BudgetSettingsModal } from './BudgetSettingsModal';

// --- CURRENCY UTILS ---
// Placed here to avoid creating new files and circular dependencies.
export const supportedCurrencies: { code: Currency, name: string }[] = [
    { code: 'USD', name: 'United States Dollar' },
    { code: 'EUR', name: 'Euro' },
    { code: 'GBP', name: 'British Pound Sterling' },
    { code: 'JPY', name: 'Japanese Yen' },
    { code: 'AMD', name: 'Armenian Dram' },
];

export const formatCurrency = (amount: number, currency: Currency) => {
    try {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
    } catch (e) {
        return `${currency} ${amount.toFixed(2)}`;
    }
};

export const getCurrencySymbol = (currency: Currency): string => {
    try {
        const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency, currencyDisplay: 'symbol' });
        const parts = formatter.formatToParts(0);
        const symbolPart = parts.find(part => part.type === 'currency');
        return symbolPart ? symbolPart.value : currency;
    } catch (e) {
        return currency;
    }
};
// --- END CURRENCY UTILS ---


const initialBudgetState: BudgetState = {
    isSetup: false,
    currentBalance: 0,
    totalSavings: 0,
    currency: 'USD',
    income: { amount: 2000, dayOfMonth: 1 },
    categories: DEFAULT_CATEGORIES,
    plan: {
        'Food': 20,
        'Home': 500,
        'Clothes': 100,
        'Entertainment': 150,
        'Money to Parents': 50,
    },
    lastIncomeAppliedMonth: null,
};

// Helper function to determine the last month income was applied
const determineLastAppliedMonth = (today: Date, incomeDay: number): string => {
    const year = today.getFullYear();
    const month = today.getMonth(); // 0-indexed
    
    // If today's date is on or after the income day, the last applied income was for the current month.
    if (today.getDate() >= incomeDay) {
        return `${year}-${month}`;
    } else {
        // If today's date is before the income day, the last applied income was for the previous month.
        const lastMonthDate = new Date(today);
        lastMonthDate.setMonth(lastMonthDate.getMonth() - 1);
        return `${lastMonthDate.getFullYear()}-${lastMonthDate.getMonth()}`;
    }
};


export const BudgetTracker: React.FC = () => {
    const [budgetState, setBudgetState] = useState<BudgetState>(initialBudgetState);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

    // Load state from localStorage on initial render
    useEffect(() => {
        try {
            const savedBudget = localStorage.getItem('adhdManagerBudgetState');
            if (savedBudget) {
                const parsedBudget = JSON.parse(savedBudget);
                // Add default currency if it's missing from old saved state
                if (!parsedBudget.currency) {
                    parsedBudget.currency = 'USD';
                }
                // Backward compatibility: Add categories if missing
                if (!parsedBudget.categories) {
                    parsedBudget.categories = DEFAULT_CATEGORIES;
                }
                setBudgetState(parsedBudget);
            }
            const savedTransactions = localStorage.getItem('adhdManagerTransactions');
            if (savedTransactions) {
                setTransactions(JSON.parse(savedTransactions));
            }
        } catch (error) {
            console.error("Failed to parse data from localStorage", error);
        }
    }, []);

    // Persist state to localStorage whenever it changes
    useEffect(() => {
        localStorage.setItem('adhdManagerBudgetState', JSON.stringify(budgetState));
    }, [budgetState]);

    useEffect(() => {
        localStorage.setItem('adhdManagerTransactions', JSON.stringify(transactions));
    }, [transactions]);


    // Core logic for monthly income and savings rollover
    useEffect(() => {
        const today = new Date();
        const currentMonthYear = `${today.getFullYear()}-${today.getMonth()}`;

        if (budgetState.isSetup && budgetState.lastIncomeAppliedMonth !== currentMonthYear) {
            if (today.getDate() >= budgetState.income.dayOfMonth) {
                setBudgetState(prevState => {
                     // Check again to prevent double application in edge cases
                    if (prevState.lastIncomeAppliedMonth === currentMonthYear) return prevState;

                    const newTotalSavings = prevState.totalSavings + prevState.currentBalance;
                    const newCurrentBalance = prevState.income.amount;
                    return {
                        ...prevState,
                        totalSavings: newTotalSavings,
                        currentBalance: newCurrentBalance,
                        lastIncomeAppliedMonth: currentMonthYear,
                    };
                });
            }
        }
    }, [budgetState.isSetup, budgetState.income.dayOfMonth, budgetState.lastIncomeAppliedMonth]);
    
    const handleSetupComplete = (initialBalance: number, income: IncomeSettings, currency: Currency) => {
        const today = new Date();
        setBudgetState(prevState => ({
            ...prevState,
            isSetup: true,
            currentBalance: initialBalance,
            income: income,
            currency: currency,
            lastIncomeAppliedMonth: determineLastAppliedMonth(today, income.dayOfMonth),
        }));
    };

    const handlePlanChange = (newPlan: BudgetPlan) => {
        setBudgetState(prevState => ({...prevState, plan: newPlan}));
    };

    const handleAddCategory = (newCategory: string) => {
        if (!budgetState.categories.includes(newCategory)) {
            setBudgetState(prev => ({
                ...prev,
                categories: [...prev.categories, newCategory],
                plan: { ...prev.plan, [newCategory]: 0 } // Initialize budget to 0 for new category
            }));
        }
    };
    
    const handleAddTransaction = (newTransactionData: Omit<Transaction, 'id' | 'date'>) => {
        const newTransaction: Transaction = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            ...newTransactionData,
        };
        setTransactions(prev => [newTransaction, ...prev]);
        setBudgetState(prevState => ({
            ...prevState,
            currentBalance: prevState.currentBalance - newTransaction.amount,
        }));
    };

    const handleDeleteTransaction = (transactionId: string) => {
        const transactionToDelete = transactions.find(t => t.id === transactionId);
        if (transactionToDelete) {
            setTransactions(prev => prev.filter(t => t.id !== transactionId));
            setBudgetState(prevState => ({
                ...prevState,
                currentBalance: prevState.currentBalance + transactionToDelete.amount,
            }));
        }
    };

    const handleSaveSettings = (newSettings: {
        currentBalance: number;
        totalSavings: number;
        income: IncomeSettings;
        currency: Currency;
    }) => {
        setBudgetState(prevState => {
            const today = new Date();
            const updatedIncome = newSettings.income || prevState.income;
    
            return {
                ...prevState,
                currentBalance: newSettings.currentBalance,
                totalSavings: newSettings.totalSavings,
                income: updatedIncome,
                currency: newSettings.currency,
                lastIncomeAppliedMonth: determineLastAppliedMonth(today, updatedIncome.dayOfMonth),
            };
        });
        setIsSettingsModalOpen(false);
    };

    if (!budgetState.isSetup) {
        return <BudgetSetup onSetupComplete={handleSetupComplete} />;
    }

    return (
        <div className="animate-fade-in space-y-8">
             <BudgetDashboard 
                currentBalance={budgetState.currentBalance}
                totalSavings={budgetState.totalSavings}
                currency={budgetState.currency}
                onEdit={() => setIsSettingsModalOpen(true)}
             />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-2 space-y-8">
                    <SpendingBreakdown
                        plan={budgetState.plan}
                        transactions={transactions}
                        currency={budgetState.currency}
                        categories={budgetState.categories}
                        onDeleteTransaction={handleDeleteTransaction}
                    />
                </div>
                <div className="lg:col-span-1 space-y-8">
                    <BudgetPlanning
                        plan={budgetState.plan}
                        categories={budgetState.categories}
                        currency={budgetState.currency}
                        onPlanChange={handlePlanChange}
                        onAddCategory={handleAddCategory}
                    />
                    <AddExpenseForm 
                        currency={budgetState.currency} 
                        categories={budgetState.categories}
                        onAddTransaction={handleAddTransaction} 
                    />
                </div>
            </div>
            {isSettingsModalOpen && (
                <BudgetSettingsModal
                    isOpen={isSettingsModalOpen}
                    onClose={() => setIsSettingsModalOpen(false)}
                    budgetState={budgetState}
                    onSave={handleSaveSettings}
                />
            )}
        </div>
    );
};
