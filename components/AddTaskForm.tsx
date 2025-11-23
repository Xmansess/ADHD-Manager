

import React, { useState } from 'react';
import { TomatoIcon } from './Icons';
import { TaskPriority } from '../types';

interface AddTaskFormProps {
  onAddTask: (title: string, estimatedPomodoros: number, priority: TaskPriority) => void;
}

export const AddTaskForm: React.FC<AddTaskFormProps> = ({ onAddTask }) => {
  const [title, setTitle] = useState('');
  const [estimate, setEstimate] = useState(1);
  const [priority, setPriority] = useState<TaskPriority>(3);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddTask(title, estimate, priority);
    setTitle('');
    setEstimate(1);
    setPriority(3);
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 items-center bg-[--color-surface] p-4 rounded-xl shadow-md flex-wrap sm:flex-nowrap">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What's one thing to do next?"
        className="flex-grow w-full sm:w-auto bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-4 py-2 border-2 border-transparent focus:border-[--color-primary] focus:outline-none focus:ring-0 transition-colors"
      />
      <div className="flex items-center gap-2">
         <select
            value={priority}
            onChange={(e) => setPriority(Number(e.target.value) as TaskPriority)}
            className="bg-[--color-surface-secondary] text-[--color-text-primary] rounded-lg px-3 py-2 border-2 border-transparent focus:border-[--color-primary] focus:outline-none cursor-pointer text-sm font-medium"
            aria-label="Task Priority"
            title="Task Priority (1 is highest)"
         >
             <option value={1}>1 - Highest</option>
             <option value={2}>2 - High</option>
             <option value={3}>3 - Medium</option>
             <option value={4}>4 - Low</option>
             <option value={5}>5 - Lowest</option>
         </select>

        <div className="flex items-center gap-2 bg-[--color-surface-secondary] px-3 py-2 rounded-lg border-2 border-transparent">
          <span className="text-red-500"><TomatoIcon filled /></span>
          <input 
              type="number" 
              min="1" 
              max="10" 
              value={estimate}
              onChange={(e) => setEstimate(parseInt(e.target.value) || 1)}
              className="w-12 bg-transparent text-[--color-text-primary] focus:outline-none font-semibold text-center"
              title="Estimated Pomodoros"
          />
        </div>
      </div>
      <button
        type="submit"
        className="bg-[--color-primary] text-[--color-text-on-primary] font-semibold py-2 px-5 rounded-lg hover:bg-[--color-primary-hover] focus:outline-none focus:ring-2 focus:ring-[--color-primary] focus:ring-opacity-50 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed whitespace-nowrap flex-grow sm:flex-grow-0"
        disabled={!title.trim()}
      >
        Add Task
      </button>
    </form>
  );
};