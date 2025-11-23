

import React, { useState, useEffect } from 'react';
import { Task, TaskPriority } from '../types';
import { TomatoIcon, XIcon } from './Icons';

interface EditTaskModalProps {
    task: Task;
    isOpen: boolean;
    onClose: () => void;
    onSave: (updatedTask: Task) => void;
}

export const EditTaskModal: React.FC<EditTaskModalProps> = ({ task, isOpen, onClose, onSave }) => {
    const [title, setTitle] = useState(task.title);
    const [description, setDescription] = useState(task.description || '');
    const [estimate, setEstimate] = useState(task.estimatedPomodoros);
    const [priority, setPriority] = useState<TaskPriority>(task.priority || 3);

    useEffect(() => {
        if (isOpen) {
            setTitle(task.title);
            setDescription(task.description || '');
            setEstimate(task.estimatedPomodoros);
            setPriority(task.priority || 3);
        }
    }, [isOpen, task]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (title.trim()) {
            onSave({
                ...task,
                title: title.trim(),
                description: description.trim(),
                estimatedPomodoros: estimate,
                priority: priority
            });
            onClose();
        }
    };

    return (
        <div className="modal-overlay animate-fade-in" onClick={onClose}>
            <div className="modal-content w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-[--color-text-primary]">Edit Task</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-[--color-text-primary] transition-colors">
                        <XIcon />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-[--color-text-secondary] mb-1">Task Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-4 py-2 border-2 border-transparent focus:border-[--color-primary] focus:outline-none focus:ring-0"
                            autoFocus
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                             <label className="block text-sm font-medium text-[--color-text-secondary] mb-1">Priority (1-5)</label>
                             <select
                                value={priority}
                                onChange={(e) => setPriority(Number(e.target.value) as TaskPriority)}
                                className="w-full bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-4 py-2 border-2 border-transparent focus:border-[--color-primary] focus:outline-none cursor-pointer"
                             >
                                 <option value={1}>1 - Highest</option>
                                 <option value={2}>2 - High</option>
                                 <option value={3}>3 - Medium</option>
                                 <option value={4}>4 - Low</option>
                                 <option value={5}>5 - Lowest</option>
                             </select>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-[--color-text-secondary] mb-1">Estimated Pomodoros</label>
                            <input
                                type="number"
                                min="1"
                                max="10"
                                value={estimate}
                                onChange={(e) => setEstimate(parseInt(e.target.value) || 1)}
                                className="w-full bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-4 py-2 border-2 border-transparent focus:border-[--color-primary] focus:outline-none text-center font-semibold"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-[--color-text-secondary] mb-1">Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={3}
                            placeholder="Add details about this task..."
                            className="w-full bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-4 py-2 border-2 border-transparent focus:border-[--color-primary] focus:outline-none focus:ring-0 resize-none"
                        />
                    </div>

                    <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-[--color-border]">
                        <button
                            type="button"
                            onClick={onClose}
                            className="bg-[--color-surface-secondary] font-semibold py-2 px-6 rounded-lg hover:bg-[--color-border] transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="bg-[--color-primary] text-[--color-text-on-primary] font-semibold py-2 px-6 rounded-lg hover:bg-[--color-primary-hover] transition-colors disabled:opacity-50"
                            disabled={!title.trim()}
                        >
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};