
import React, { useState, useEffect } from 'react';
import { Task, TaskStatus } from '../types';
import { TaskCard } from './TaskCard';
import { PencilIcon, GripVerticalIcon, CheckIcon, XIcon, TrashIcon } from './Icons';

interface BoardProps {
  status: TaskStatus;
  tasks: Task[];
  updateTask: (task: Task) => void;
  deleteTask: (taskId: string) => void;
  onDragStart: (taskId: string) => void; // For Tasks
  onDrop: () => void; // For Tasks
  isDraggingOver: boolean;
  onFocusTask: (task: Task) => void;
  onEditTask: (task: Task) => void; // New prop for editing
  onRename: (newName: string) => void;
  onDelete: () => void;
  onColumnDragStart: (e: React.DragEvent) => void; // New prop for Column Drag
}

const WIP_LIMIT = 3;

export const Board: React.FC<BoardProps> = ({ 
    status, 
    tasks, 
    updateTask, 
    deleteTask, 
    onDragStart, 
    onDrop, 
    isDraggingOver, 
    onFocusTask, 
    onEditTask,
    onRename,
    onDelete,
    onColumnDragStart 
}) => {
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [titleInputValue, setTitleInputValue] = useState(status);

    useEffect(() => {
        setTitleInputValue(status);
    }, [status]);

    // Handle dropping items onto this board
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        // If we are dragging a column, allow the event to bubble up to the parent container
        // We do NOT preventDefault here if it's a column, because this component handles Tasks.
        if (e.dataTransfer.types.includes('application/adhd-column')) {
            return;
        }
        // If it's a task, we accept the drop here
        e.preventDefault();
    };

    const handleDropInternal = (e: React.DragEvent<HTMLDivElement>) => {
        // If it's a column, ignore it here so it bubbles to the App component
        if (e.dataTransfer.types.includes('application/adhd-column')) {
            return;
        }
        
        // It's a task, handle it and stop it from affecting the column
        e.preventDefault();
        e.stopPropagation();
        onDrop();
    };
    
    const handleTitleSave = () => {
        if (titleInputValue.trim() && titleInputValue !== status) {
            onRename(titleInputValue);
        } else {
            setTitleInputValue(status); // Revert if empty or unchanged
        }
        setIsEditingTitle(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleTitleSave();
        } else if (e.key === 'Escape') {
            setTitleInputValue(status);
            setIsEditingTitle(false);
        }
    };
    
    const isWipLimitReached = status === 'In Progress' && tasks.length >= WIP_LIMIT;
    const isDefaultStatus = ['To Do', 'In Progress', 'Done'].includes(status);
    const cssVarBase = isDefaultStatus ? status.toLowerCase().replace(' ', '') : 'custom';

    return (
        <div 
            className={`rounded-xl p-4 transition-all duration-300 h-full ${isDraggingOver ? 'bg-[--color-surface-secondary]/50' : ''} bg-[--color-${cssVarBase}-bg] flex flex-col`}
            onDragOver={handleDragOver}
            onDrop={handleDropInternal}
        >
            <div className={`flex items-center justify-between px-2 py-1 mb-4 border-l-4 border-[--color-${cssVarBase}-border] group/header min-h-[40px]`}>
              <div className="flex items-center gap-2 flex-grow min-w-0">
                   {/* Drag Handle - Specific target for initiating column drag */}
                  <div 
                    draggable 
                    onDragStart={onColumnDragStart}
                    className="cursor-grab active:cursor-grabbing text-[--color-text-secondary] hover:text-[--color-primary] -ml-2 p-1 flex-shrink-0"
                    title="Drag to reorder column"
                  >
                      <GripVerticalIcon />
                  </div>

                  {isEditingTitle ? (
                      <div className="flex items-center gap-1 flex-grow">
                          <input
                              autoFocus
                              type="text"
                              value={titleInputValue}
                              onChange={(e) => setTitleInputValue(e.target.value)}
                              onBlur={handleTitleSave}
                              onKeyDown={handleKeyDown}
                              className="w-full bg-[--color-surface] text-sm font-bold px-2 py-1 rounded border border-[--color-primary] focus:outline-none"
                          />
                          <button onClick={handleTitleSave} className="text-green-600 hover:text-green-700 p-1 flex-shrink-0"><CheckIcon /></button>
                          <button onClick={() => { setTitleInputValue(status); setIsEditingTitle(false); }} className="text-red-500 hover:text-red-600 p-1 flex-shrink-0"><XIcon /></button>
                      </div>
                  ) : (
                      <>
                          <h2 
                            className={`text-lg font-bold text-[--color-${cssVarBase}-text] truncate cursor-pointer hover:underline`}
                            onClick={() => setIsEditingTitle(true)}
                            title="Click to rename"
                          >
                              {status}
                          </h2>
                          
                          {/* Action Buttons - Moved outside of h2/div to prevent event conflicts */}
                          <div className="flex items-center opacity-0 group-hover/header:opacity-100 transition-opacity gap-0.5 ml-1 flex-shrink-0">
                                <button 
                                    className="text-[--color-text-secondary] hover:text-[--color-primary] transition-colors p-1.5 rounded-md hover:bg-[--color-surface-secondary]"
                                    aria-label="Rename column"
                                    onClick={() => setIsEditingTitle(true)}
                                >
                                    <PencilIcon className="h-4 w-4" />
                                </button>
                                <button 
                                    className="text-[--color-text-secondary] hover:text-red-500 transition-colors p-1.5 rounded-md hover:bg-[--color-surface-secondary]"
                                    aria-label="Delete column"
                                    onClick={onDelete}
                                >
                                    <TrashIcon className="h-4 w-4" />
                                </button>
                          </div>
                      </>
                  )}
              </div>

              <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                {status === 'In Progress' && (
                  <span className={`text-xs font-semibold ${isWipLimitReached ? 'text-red-500' : `text-[--color-${cssVarBase}-text]`}`}>
                      {tasks.length}/{WIP_LIMIT}
                  </span>
                )}
                <span className={`px-3 py-1 text-sm font-semibold rounded-full bg-[--color-${cssVarBase}-bg] text-[--color-${cssVarBase}-text] border border-[--color-${cssVarBase}-border]/20`}>
                  {tasks.length}
                </span>
              </div>
            </div>
            
            <div className="space-y-4 flex-grow overflow-y-auto min-h-[200px]">
                {tasks.map(task => (
                    <TaskCard 
                        key={task.id} 
                        task={task} 
                        updateTask={updateTask} 
                        deleteTask={deleteTask}
                        onDragStart={onDragStart}
                        onFocus={() => onFocusTask(task)}
                        onEdit={() => onEditTask(task)}
                    />
                ))}
                 {tasks.length === 0 && (
                    <div className="h-full flex items-center justify-center text-[--color-text-secondary] italic text-sm opacity-50 min-h-[100px]">
                        Empty
                    </div>
                )}
            </div>
        </div>
    );
};
