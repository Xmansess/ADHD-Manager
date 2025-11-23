

import React from 'react';
import { Task, TimerState } from '../types';
import { PomodoroTimer } from './PomodoroTimer';
import { TomatoIcon, ClockIcon } from './Icons';

interface FocusModeProps {
    task: Task;
    onClose: () => void;
    updateTask: (task: Task) => void;
    timerState: TimerState;
    onToggleTimer: () => void;
    onResetTimer: () => void;
    onSetTimerDurations: (newDurations: { work?: number; break?: number }) => void;
}

export const FocusMode: React.FC<FocusModeProps> = ({ 
    task, 
    onClose, 
    updateTask,
    timerState,
    onToggleTimer,
    onResetTimer,
    onSetTimerDurations
}) => {

    const handleSubtaskToggle = (subtaskId: string) => {
        const updatedSubtasks = task.subtasks.map(st =>
            st.id === subtaskId ? { ...st, completed: !st.completed } : st
        );
        updateTask({ ...task, subtasks: updatedSubtasks });
    };

    // Only show timer for the task it's associated with, or if no timer is active
    const isTimerForThisTask = !timerState.taskId || timerState.taskId === task.id;

    const formatTimeSpent = (minutes: number) => {
        if (!minutes) return '0m';
        const h = Math.floor(minutes / 60);
        const m = Math.floor(minutes % 60);
        return h > 0 ? `${h}h ${m}m` : `${m}m`;
    };

    return (
        <div 
            className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in"
            onClick={onClose}
        >
            <div 
                className="bg-[--color-surface] rounded-2xl shadow-2xl p-8 max-w-2xl w-full mx-4"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-2">
                    <h2 className="text-3xl font-bold text-[--color-text-primary]">{task.title}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-[--color-text-primary] transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                
                {/* Stats Header */}
                <div className="flex items-center gap-6 mb-6 text-sm text-[--color-text-secondary] bg-[--color-surface-secondary] p-3 rounded-lg">
                    <div className="flex items-center gap-2">
                        <TomatoIcon filled className="text-red-500 h-5 w-5" />
                        <span className="font-semibold">{task.completedPomodoros} / {task.estimatedPomodoros} Sessions</span>
                    </div>
                    <div className="w-px h-4 bg-gray-300"></div>
                    <div className="flex items-center gap-2">
                        <ClockIcon className="h-5 w-5" />
                        <span className="font-semibold">{formatTimeSpent(task.totalTimeSpent)} Total Focus</span>
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-[--color-text-secondary]">Checklist</h3>
                        {task.subtasks.length > 0 ? (
                             <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                                {task.subtasks.map(subtask => (
                                    <div key={subtask.id} className="flex items-center">
                                        <input
                                            type="checkbox"
                                            id={`focus-subtask-${subtask.id}`}
                                            checked={subtask.completed}
                                            onChange={() => handleSubtaskToggle(subtask.id)}
                                            className="h-5 w-5 rounded border-gray-300 text-[--color-primary] focus:ring-[--color-primary] cursor-pointer flex-shrink-0"
                                        />
                                        <label htmlFor={`focus-subtask-${subtask.id}`} className={`ml-3 text-base cursor-pointer ${subtask.completed ? 'line-through text-[--color-text-secondary]' : 'text-[--color-text-primary]'}`}>
                                            {subtask.text}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-[--color-text-secondary] italic">No sub-tasks. Break down this task for a clearer path!</p>
                        )}
                    </div>
                    <div>
                        {isTimerForThisTask ? (
                            <PomodoroTimer 
                                isActive={timerState.isActive}
                                timeRemaining={timerState.timeRemaining}
                                mode={timerState.mode}
                                workDuration={timerState.workDuration}
                                breakDuration={timerState.breakDuration}
                                onToggle={onToggleTimer}
                                onReset={onResetTimer}
                                onDurationChange={onSetTimerDurations}
                            />
                        ) : (
                            <div className="flex items-center justify-center h-full bg-[--color-surface-secondary]/50 rounded-lg p-4">
                                <p className="text-center text-[--color-text-secondary]">Another task is currently in focus. Please complete or reset that timer first.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};