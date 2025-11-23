
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Habit, HabitCompletions } from '../types';
import { TrashIcon, FlameIcon, PencilIcon, DocumentTextIcon, XIcon } from './Icons';

// Helper functions for date management
const getDaysInMonth = (year: number, month: number): Date[] => {
    const date = new Date(year, month, 1);
    const days: Date[] = [];
    while (date.getMonth() === month) {
        days.push(new Date(date));
        date.setDate(date.getDate() + 1);
    }
    return days;
};

// Robust date formatting that avoids timezone issues
const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

interface HabitModalProps {
    habit: Habit;
    onClose: () => void;
    onSave: (updatedHabit: Habit) => void;
}

const HabitModal: React.FC<HabitModalProps> = ({ habit, onClose, onSave }) => {
    const [name, setName] = useState(habit.name);
    const [notes, setNotes] = useState(habit.notes || '');

    const handleSave = () => {
        if (name.trim()) {
            onSave({ ...habit, name: name.trim(), notes: notes.trim() });
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
            <div className="bg-[--color-surface] p-6 rounded-xl shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-[--color-text-primary]">Edit Habit</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-[--color-text-primary]">
                        <XIcon />
                    </button>
                </div>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-[--color-text-secondary] mb-1">Habit Name</label>
                        <input 
                            type="text" 
                            value={name} 
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[--color-primary]"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-[--color-text-secondary] mb-1">Notes (Optional)</label>
                        <textarea 
                            value={notes} 
                            onChange={(e) => setNotes(e.target.value)}
                            className="w-full bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[--color-primary] min-h-[100px]"
                            placeholder="Add motivation, context, or triggers..."
                        />
                    </div>
                    <div className="flex justify-end gap-3 mt-6">
                        <button onClick={onClose} className="px-4 py-2 rounded-lg text-[--color-text-secondary] hover:bg-[--color-surface-secondary]">Cancel</button>
                        <button onClick={handleSave} className="px-4 py-2 rounded-lg bg-[--color-primary] text-[--color-text-on-primary] font-semibold hover:bg-[--color-primary-hover]">Save Changes</button>
                    </div>
                </div>
            </div>
        </div>
    );
};


// Main Component
export const HabitTracker: React.FC = () => {
    const [habits, setHabits] = useState<Habit[]>([]);
    const [completions, setCompletions] = useState<HabitCompletions>({});
    const [currentDate, setCurrentDate] = useState(new Date());
    const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
    
    // Resize state
    const [sidebarWidth, setSidebarWidth] = useState(() => {
        const saved = localStorage.getItem('adhdManagerHabitSidebarWidth');
        return saved ? parseInt(saved, 10) : 200;
    });
    const isResizing = useRef(false);
    const headerRef = useRef<HTMLDivElement>(null);

    // Load from localStorage
    useEffect(() => {
        try {
            const savedHabits = localStorage.getItem('adhdManagerHabits');
            if (savedHabits) {
                setHabits(JSON.parse(savedHabits));
            } else {
                setHabits([
                    { id: 'h1', name: 'Drink 8 glasses of water', icon: '💧', color: 'bg-sky-500'},
                    { id: 'h2', name: 'Read for 15 minutes', icon: '📚', color: 'bg-indigo-500'}
                ]);
            }

            const savedCompletions = localStorage.getItem('adhdManagerHabitCompletions');
            if (savedCompletions) setCompletions(JSON.parse(savedCompletions));

        } catch (error) {
            console.error("Failed to parse habit data from localStorage", error);
        }
    }, []);

    // Save to localStorage
    useEffect(() => {
        localStorage.setItem('adhdManagerHabits', JSON.stringify(habits));
    }, [habits]);

    useEffect(() => {
        localStorage.setItem('adhdManagerHabitCompletions', JSON.stringify(completions));
    }, [completions]);

    useEffect(() => {
        localStorage.setItem('adhdManagerHabitSidebarWidth', String(sidebarWidth));
    }, [sidebarWidth]);

    // Resize Logic
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isResizing.current) return;
            
            if (headerRef.current) {
                const headerRect = headerRef.current.getBoundingClientRect();
                const newWidth = e.clientX - headerRect.left;
                if (newWidth >= 150 && newWidth <= 600) {
                    setSidebarWidth(newWidth);
                }
            }
        };

        const handleMouseUp = () => {
            if (isResizing.current) {
                isResizing.current = false;
                document.body.style.cursor = '';
                document.body.style.userSelect = '';
            }
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);

        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }, []);

    const handleMouseDown = (e: React.MouseEvent) => {
        isResizing.current = true;
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none'; 
        e.preventDefault();
        e.stopPropagation();
    };

    const daysInMonth = useMemo(() => getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth()), [currentDate]);
    
    const gridStyle = {
        gridTemplateColumns: `${sidebarWidth}px repeat(${daysInMonth.length}, minmax(40px, 1fr))`
    };

    // Handlers
    const addHabit = (name: string, notes: string) => {
        if (!name.trim()) return;
        const newHabit: Habit = {
            id: Date.now().toString(),
            name: name.trim(),
            icon: '🔥', // Default emoji
            color: 'bg-orange-500', // Default color
            notes: notes.trim()
        };
        setHabits(prev => [...prev, newHabit]);
    };
    
    const deleteHabit = (habitId: string) => {
        if (window.confirm('Are you sure you want to delete this habit and all its data?')) {
            setHabits(prev => prev.filter(h => h.id !== habitId));
        }
    }

    const updateHabit = (updatedHabit: Habit) => {
        setHabits(prev => prev.map(h => h.id === updatedHabit.id ? updatedHabit : h));
    };

    const toggleCompletion = (habitId: string, date: Date) => {
        const dateString = formatDate(date);
        setCompletions(prev => {
            const newCompletions = { ...prev };
            const todaysCompletions = newCompletions[dateString] || [];
            
            if (todaysCompletions.includes(habitId)) {
                newCompletions[dateString] = todaysCompletions.filter(id => id !== habitId);
            } else {
                newCompletions[dateString] = [...todaysCompletions, habitId];
            }
            return newCompletions;
        });
    };
    
    const calculateStreak = (habitId: string) => {
        let streak = 0;
        const checkDate = new Date(); 
        
        const todayStr = formatDate(checkDate);
        if (! (completions[todayStr] || []).includes(habitId) ) {
            checkDate.setDate(checkDate.getDate() - 1);
        }
        
        while(true) {
            const dateStr = formatDate(checkDate);
            if((completions[dateStr] || []).includes(habitId)) {
                streak++;
                checkDate.setDate(checkDate.getDate() - 1);
            } else {
                break;
            }
        }

        return streak;
    };

    const AddHabitForm = () => {
        const [name, setName] = useState('');
        const [notes, setNotes] = useState('');
        const [isExpanded, setIsExpanded] = useState(false);

        const handleSubmit = (e: React.FormEvent) => {
            e.preventDefault();
            addHabit(name, notes);
            setName('');
            setNotes('');
            setIsExpanded(false);
        }
        return (
             <form onSubmit={handleSubmit} className="bg-[--color-surface] p-4 rounded-xl shadow-md mb-8">
                <div className="flex gap-2 items-start">
                    <div className="flex-grow space-y-2">
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Add a new habit to track..."
                            className="w-full bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-4 py-2 border-2 border-transparent focus:border-[--color-primary] focus:outline-none focus:ring-0 transition-colors"
                        />
                        {isExpanded && (
                            <textarea 
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Add notes (optional)..."
                                className="w-full bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-4 py-2 border-none focus:ring-2 focus:ring-[--color-primary] text-sm min-h-[80px]"
                            />
                        )}
                    </div>
                    <div className="flex flex-col gap-2">
                         <button
                            type="submit"
                            className="bg-[--color-primary] text-[--color-text-on-primary] font-semibold py-2 px-5 rounded-lg hover:bg-[--color-primary-hover] focus:outline-none focus:ring-2 focus:ring-[--color-primary] focus:ring-opacity-50 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed whitespace-nowrap"
                            disabled={!name.trim()}
                        >
                            Add Habit
                        </button>
                        <button 
                            type="button" 
                            onClick={() => setIsExpanded(!isExpanded)}
                            className="text-xs text-[--color-text-secondary] hover:text-[--color-primary] underline"
                        >
                            {isExpanded ? 'Hide Notes' : '+ Add Notes'}
                        </button>
                    </div>
                </div>
            </form>
        )
    }

    // Main render
    return (
        <div className="animate-fade-in space-y-8">
            <AddHabitForm />
            
            <div className="bg-[--color-surface] p-4 sm:p-6 rounded-xl shadow-md overflow-x-auto">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h2>
                </div>
                
                <div className="min-w-[900px]">
                    <div style={gridStyle} className="grid gap-1 text-center font-semibold text-[--color-text-secondary] text-sm pb-2 border-b-2 border-[--color-border]">
                        <div ref={headerRef} className="sticky left-0 bg-[--color-surface] text-left pl-2 relative group z-20 flex items-center justify-between shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                            <span>Habit</span>
                            <div 
                                onMouseDown={handleMouseDown}
                                className="absolute top-0 right-0 bottom-0 w-4 -mr-2 cursor-col-resize z-30 flex justify-center group-hover/handle"
                                title="Drag to resize"
                            >
                                <div className="w-1 h-full bg-[--color-primary] opacity-0 group-hover:opacity-50 transition-opacity rounded-full"></div>
                            </div>
                        </div>
                        {daysInMonth.map(day => {
                            const isToday = formatDate(day) === formatDate(new Date());
                            return (
                                <div key={day.toString()} className={`p-1 rounded-md ${isToday ? 'bg-[--color-primary-bg] text-[--color-primary-text-on-bg]' : ''}`}>
                                    <div>{day.toLocaleDateString('default', { weekday: 'short' }).slice(0, 1)}</div>
                                    <div>{day.getDate()}</div>
                                </div>
                            )
                        })}
                    </div>
                    
                    <div className="space-y-1 mt-1">
                         {habits.length === 0 && (
                            <div className="text-center py-10 text-[--color-text-secondary]">
                                <p>No habits yet. Add one to get started!</p>
                            </div>
                         )}
                        {habits.map(habit => {
                             const streak = calculateStreak(habit.id);
                             return (
                                <div key={habit.id} style={gridStyle} className="grid gap-1 items-center group hover:bg-[--color-surface-secondary]/50 rounded-lg">
                                    <div className="sticky left-0 bg-[--color-surface] group-hover:bg-[--color-surface-secondary]/50 rounded-l-lg flex items-center gap-2 text-left p-2 h-full z-10 border-r border-transparent group-hover:border-[--color-border] transition-colors">
                                         <div className="flex flex-col gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => setEditingHabit(habit)} className="text-gray-400 hover:text-[--color-primary] p-1 rounded-full" aria-label={`Edit ${habit.name}`}>
                                                <PencilIcon />
                                            </button>
                                            <button onClick={() => deleteHabit(habit.id)} className="text-gray-400 hover:text-red-500 p-1 rounded-full" aria-label={`Delete ${habit.name}`}>
                                                <TrashIcon />
                                            </button>
                                        </div>
                                        <div className="flex-grow overflow-hidden cursor-pointer" onClick={() => setEditingHabit(habit)}>
                                            <div className="flex items-center gap-1">
                                                <div className="font-semibold text-[--color-text-primary] truncate" title={habit.name}>{habit.name}</div>
                                                {habit.notes && <span className="text-[--color-text-secondary]" title="Has notes"><DocumentTextIcon /></span>}
                                            </div>
                                            {streak > 0 && (
                                                <div className="flex items-center gap-1 text-xs text-orange-500 font-semibold animate-fade-in">
                                                    <FlameIcon />
                                                    <span>{streak} day streak</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    {daysInMonth.map(day => {
                                        const dateString = formatDate(day);
                                        const isCompleted = (completions[dateString] || []).includes(habit.id);
                                        // Use pure date comparison to avoid time issues
                                        const now = new Date();
                                        const todayStr = formatDate(now);
                                        const isFuture = dateString > todayStr;

                                        return (
                                            <div key={dateString} className="flex justify-center items-center h-12">
                                                <button
                                                    onClick={() => toggleCompletion(habit.id, day)}
                                                    disabled={isFuture}
                                                    className={`w-7 h-7 rounded-lg transition-all duration-200 border-2 
                                                        ${isCompleted ? 'bg-[--color-primary] border-[--color-primary] shadow-inner' : 'bg-[--color-surface-secondary] border-transparent'} 
                                                        ${isFuture ? 'opacity-20 cursor-not-allowed bg-[--color-border]' : 'hover:border-[--color-primary-focus]'}`}
                                                    aria-label={`Mark ${habit.name} as ${isCompleted ? 'not completed' : 'completed'} for ${dateString}`}
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>
            
            {editingHabit && (
                <HabitModal 
                    habit={editingHabit} 
                    onClose={() => setEditingHabit(null)} 
                    onSave={updateHabit} 
                />
            )}
        </div>
    );
};
