import React, { useState } from 'react';
import { Task, Subtask, TaskStatus, TaskPriority } from '../types';
import { breakDownTask } from '../services/geminiService';
import { TrashIcon, MagicWandIcon, FocusIcon, SubtaskEditIcon, XIcon, TomatoIcon, ClockIcon, PencilIcon } from './Icons';

interface TaskCardProps {
  task: Task;
  updateTask: (task: Task) => void;
  deleteTask: (taskId: string) => void;
  onDragStart: (taskId: string) => void;
  onFocus: (task: Task) => void;
  onEdit: () => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, updateTask, deleteTask, onDragStart, onFocus, onEdit }) => {
    const [isBreakingDown, setIsBreakingDown] = useState(false);
    const [newSubtask, setNewSubtask] = useState('');
    const [editingSubtaskId, setEditingSubtaskId] = useState<string | null>(null);
    const [editingSubtaskText, setEditingSubtaskText] = useState('');

    const handleSubtaskToggle = (subtaskId: string) => {
        const updatedSubtasks = task.subtasks.map(st => 
            st.id === subtaskId ? { ...st, completed: !st.completed } : st
        );
        updateTask({ ...task, subtasks: updatedSubtasks });
    };

    const handleSubtaskDelete = (subtaskId: string, e?: React.MouseEvent) => {
        if (e) {
            e.stopPropagation();
            e.preventDefault();
        }
        // Removed window.confirm for smoother UX and to prevent blocking issues
        const updatedSubtasks = task.subtasks.filter(st => st.id !== subtaskId);
        updateTask({ ...task, subtasks: updatedSubtasks });
    };

    const handleSubtaskEditStart = (subtask: Subtask, e?: React.MouseEvent) => {
        if (e) {
            e.stopPropagation();
            e.preventDefault();
        }
        setEditingSubtaskId(subtask.id);
        setEditingSubtaskText(subtask.text);
    };

    const handleSubtaskEditSave = () => {
        if (!editingSubtaskId) return;
        
        if (editingSubtaskText.trim() === '') {
            handleSubtaskDelete(editingSubtaskId);
        } else {
            const updatedSubtasks = task.subtasks.map(st =>
                st.id === editingSubtaskId ? { ...st, text: editingSubtaskText.trim() } : st
            );
            updateTask({ ...task, subtasks: updatedSubtasks });
        }
        
        setEditingSubtaskId(null);
        setEditingSubtaskText('');
    };

    const handleAddSubtask = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && newSubtask.trim()) {
            const newSub: Subtask = {
                id: `sub-${Date.now()}`,
                text: newSubtask.trim(),
                completed: false,
            };
            updateTask({ ...task, subtasks: [...task.subtasks, newSub]});
            setNewSubtask('');
        }
    };
    
    const handleBreakdownClick = async () => {
        setIsBreakingDown(true);
        const generatedSubtasks = await breakDownTask(task.title);
        updateTask({ ...task, subtasks: [...task.subtasks, ...generatedSubtasks] });
        setIsBreakingDown(false);
    };

    // Pomodoro Estimation Logic
    const handleEstimateChange = (newEstimate: number) => {
        updateTask({ ...task, estimatedPomodoros: newEstimate });
    };

    // Time Formatting
    const formatTimeSpent = (minutes: number) => {
        if (!minutes) return '0m';
        const h = Math.floor(minutes / 60);
        const m = Math.floor(minutes % 60);
        if (h > 0) return `${h}h ${m}m`;
        return `${m}m`;
    };

    const getPriorityStyles = (p?: TaskPriority) => {
        const priority = p || 3;
        switch(priority) {
            case 1: return 'bg-red-600 text-white'; // Highest
            case 2: return 'bg-orange-500 text-white';
            case 3: return 'bg-yellow-400 text-yellow-900';
            case 4: return 'bg-blue-400 text-white';
            case 5: return 'bg-slate-300 text-slate-700'; // Lowest
            default: return 'bg-yellow-400 text-yellow-900'; // Default Medium
        }
    };
    
    const getPriorityLabel = (p?: TaskPriority) => {
        const priority = p || 3;
        const labels = {
            1: "Highest",
            2: "High",
            3: "Medium",
            4: "Low",
            5: "Lowest"
        };
        return `${priority} - ${labels[priority as keyof typeof labels] || 'Medium'}`;
    };

    const progress = task.subtasks.length > 0
        ? (task.subtasks.filter(st => st.completed).length / task.subtasks.length) * 100
        : task.status === 'Done' ? 100 : 0;

    return (
        <div
            draggable
            onDragStart={() => onDragStart(task.id)}
            className="bg-[--color-surface] p-4 rounded-lg shadow-sm cursor-grab active:cursor-grabbing border border-[--color-border] hover:shadow-md transition-shadow"
        >
            <div className="flex justify-between items-start gap-2 mb-3">
                <div className="flex-grow min-w-0">
                     <div className="flex items-center gap-2 mb-1">
                        <div 
                            className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${getPriorityStyles(task.priority)}`} 
                            title={`Priority: ${getPriorityLabel(task.priority)}`}
                        >
                            {task.priority || 3}
                        </div>
                        <h3 className="font-semibold text-[--color-text-primary] break-words leading-tight">{task.title}</h3>
                     </div>
                     {task.description && (
                         <p className="text-xs text-[--color-text-secondary] mb-2 line-clamp-2 break-words pl-4">{task.description}</p>
                     )}
                </div>
                <div className="flex items-center flex-shrink-0 bg-[--color-surface] rounded-lg shadow-sm p-0.5 border border-[--color-border] ml-1">
                    {task.status !== 'Done' && (
                         <button onClick={() => onFocus(task)} className="text-gray-400 hover:text-[--color-primary] transition-colors p-1.5" aria-label="Focus on task" title="Focus Mode">
                            <FocusIcon />
                        </button>
                    )}
                    <button onClick={onEdit} className="text-gray-400 hover:text-[--color-primary] transition-colors p-1.5" aria-label="Edit task" title="Edit Task">
                        <PencilIcon />
                    </button>
                    <button onClick={() => deleteTask(task.id)} className="text-gray-400 hover:text-red-500 transition-colors p-1.5" aria-label="Delete task" title="Delete Task">
                        <TrashIcon />
                    </button>
                </div>
            </div>

            {/* Pomodoro & Time Stats */}
            <div className="flex items-center gap-4 mb-3 text-xs text-[--color-text-secondary] pl-4">
                <div className="flex items-center gap-1" title={`Estimated: ${task.estimatedPomodoros}, Completed: ${task.completedPomodoros}`}>
                    {[...Array(Math.max(task.estimatedPomodoros, task.completedPomodoros))].map((_, i) => (
                        <button 
                            key={i} 
                            onClick={(e) => { e.stopPropagation(); handleEstimateChange(i + 1); }}
                            className={`transition-transform hover:scale-110 ${i < task.completedPomodoros ? 'text-red-500' : 'text-gray-300 hover:text-red-300'}`}
                        >
                            <TomatoIcon filled={i < task.completedPomodoros} className="h-4 w-4" />
                        </button>
                    ))}
                    <button 
                        onClick={() => handleEstimateChange((task.estimatedPomodoros || 0) + 1)}
                        className="ml-1 text-gray-300 hover:text-gray-400 p-2 -my-2 text-xl font-bold leading-none"
                        title="Increase estimate"
                    >
                        +
                    </button>
                </div>
                {task.totalTimeSpent > 0 && (
                     <div className="flex items-center gap-1 bg-[--color-surface-secondary] px-1.5 py-0.5 rounded text-[--color-text-primary]" title="Total time spent in Focus Mode">
                        <ClockIcon className="h-3 w-3" />
                        <span>{formatTimeSpent(task.totalTimeSpent)}</span>
                    </div>
                )}
            </div>

            {task.subtasks.length > 0 && (
                <div className="my-3 pl-4">
                    <div className="w-full bg-[--color-surface-secondary] rounded-full h-2 mb-2">
                        <div className="bg-[--color-primary] h-2 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                    </div>
                     <div className="space-y-2">
                        {task.subtasks.map(subtask => (
                            <div key={subtask.id} className="flex items-center group">
                                <input
                                    type="checkbox"
                                    id={`subtask-${subtask.id}`}
                                    checked={subtask.completed}
                                    onChange={() => handleSubtaskToggle(subtask.id)}
                                    className="subtask-checkbox h-4 w-4 rounded border-gray-300 text-[--color-primary] focus:ring-[--color-primary] focus:ring-offset-2 focus:ring-offset-[--color-surface] cursor-pointer flex-shrink-0"
                                />
                                {editingSubtaskId === subtask.id ? (
                                    <input
                                        type="text"
                                        value={editingSubtaskText}
                                        onChange={(e) => setEditingSubtaskText(e.target.value)}
                                        onBlur={handleSubtaskEditSave}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') handleSubtaskEditSave();
                                            if (e.key === 'Escape') setEditingSubtaskId(null);
                                        }}
                                        className="flex-grow bg-[--color-surface-secondary] text-sm rounded px-2 py-0.5 border-none focus:ring-1 focus:ring-[--color-primary] ml-3"
                                        autoFocus
                                    />
                                ) : (
                                    <>
                                        <label
                                            htmlFor={`subtask-${subtask.id}`}
                                            className={`ml-3 text-sm flex-grow cursor-pointer ${subtask.completed ? 'line-through text-[--color-text-secondary]' : 'text-[--color-text-primary]'}`}
                                        >
                                            {subtask.text}
                                        </label>
                                        <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                                            <button
                                                type="button"
                                                onClick={(e) => handleSubtaskEditStart(subtask, e)}
                                                className="p-1 text-[--color-text-secondary] hover:text-[--color-primary]"
                                                aria-label="Edit sub-task"
                                            >
                                                <SubtaskEditIcon />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={(e) => handleSubtaskDelete(subtask.id, e)}
                                                className="p-1 text-[--color-text-secondary] hover:text-red-500"
                                                aria-label="Delete sub-task"
                                            >
                                                <XIcon />
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
             <div className="mt-3 pl-4">
                <input 
                    type="text"
                    value={newSubtask}
                    onChange={(e) => setNewSubtask(e.target.value)}
                    onKeyDown={handleAddSubtask}
                    placeholder="+ Add sub-task"
                    className="w-full bg-[--color-surface-secondary]/50 text-sm rounded px-2 py-1 border-none focus:ring-1 focus:ring-[--color-primary]"
                />
            </div>
            <div className="mt-4 pt-3 border-t border-[--color-border]">
                <button 
                    onClick={handleBreakdownClick} 
                    disabled={isBreakingDown}
                    className="w-full flex items-center justify-center gap-2 text-sm text-[--color-primary] font-medium py-2 px-3 rounded-md hover:bg-[--color-primary-bg] transition-colors disabled:opacity-50 disabled:cursor-wait"
                >
                    {isBreakingDown ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Thinking...
                        </>
                    ) : (
                        <>
                            <MagicWandIcon />
                            Break Down Task
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};