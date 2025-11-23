

import React, { useState, useEffect } from 'react';
import { Task, Column } from '../types';
import { TaskCard } from './TaskCard';
import { PencilIcon, GripVerticalIcon, CheckIcon, XIcon, TrashIcon, PaletteIcon } from './Icons';

interface BoardProps {
  column: Column;
  tasks: Task[];
  updateTask: (task: Task) => void;
  deleteTask: (taskId: string) => void;
  onDragStart: (taskId: string) => void; 
  onDrop: () => void; 
  isDraggingOver: boolean;
  onFocusTask: (task: Task) => void;
  onEditTask: (task: Task) => void; 
  onRename: (newName: string) => void;
  onColumnDragStart: (e: React.DragEvent) => void; 
  onDeleteColumn: () => void;
  onColorChange: (color: string) => void;
}

const WIP_LIMIT = 3;

// Helper to add opacity to hex color
const hexToRgba = (hex: string, alpha: number) => {
    let r = 0, g = 0, b = 0;
    if (hex.length === 4) {
        r = parseInt("0x" + hex[1] + hex[1]);
        g = parseInt("0x" + hex[2] + hex[2]);
        b = parseInt("0x" + hex[3] + hex[3]);
    } else if (hex.length === 7) {
        r = parseInt("0x" + hex[1] + hex[2]);
        g = parseInt("0x" + hex[3] + hex[4]);
        b = parseInt("0x" + hex[5] + hex[6]);
    }
    return `rgba(${r},${g},${b},${alpha})`;
};

export const Board: React.FC<BoardProps> = ({ 
    column, 
    tasks, 
    updateTask, 
    deleteTask, 
    onDragStart, 
    onDrop, 
    isDraggingOver, 
    onFocusTask, 
    onEditTask,
    onRename,
    onColumnDragStart,
    onDeleteColumn,
    onColorChange
}) => {
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [titleInputValue, setTitleInputValue] = useState(column.title);
    const [showColorPicker, setShowColorPicker] = useState(false);

    useEffect(() => {
        setTitleInputValue(column.title);
    }, [column.title]);

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        if (e.dataTransfer.types.includes('application/adhd-column')) {
            return;
        }
        e.preventDefault();
    };

    const handleDropInternal = (e: React.DragEvent<HTMLDivElement>) => {
        if (e.dataTransfer.types.includes('application/adhd-column')) {
            return;
        }
        
        e.preventDefault();
        e.stopPropagation();
        onDrop();
    };
    
    const handleTitleSave = () => {
        if (titleInputValue.trim() && titleInputValue !== column.title) {
            onRename(titleInputValue);
        } else {
            setTitleInputValue(column.title);
        }
        setIsEditingTitle(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleTitleSave();
        } else if (e.key === 'Escape') {
            setTitleInputValue(column.title);
            setIsEditingTitle(false);
        }
    };
    
    const isWipLimitReached = column.title === 'In Progress' && tasks.length >= WIP_LIMIT;
    const isDark = document.documentElement.classList.contains('dark');
    
    // Dynamic styles based on column color
    const containerStyle = {
        backgroundColor: hexToRgba(column.color, 0.1),
        borderColor: column.color,
    };
    const titleStyle = {
        color: isDark ? '#ffffff' : '#1f2937', // Readable text
    };
    const borderLeftStyle = {
        borderLeftColor: column.color
    };

    return (
        <div 
            className={`rounded-xl p-4 transition-all duration-300 h-full flex flex-col border border-transparent ${isDraggingOver ? 'ring-2 ring-offset-2 ring-indigo-400' : ''}`}
            style={containerStyle}
            onDragOver={handleDragOver}
            onDrop={handleDropInternal}
        >
            <div 
                className="flex items-center justify-between px-2 py-1 mb-4 border-l-4 group/header"
                style={borderLeftStyle}
            >
              <div className="flex items-center gap-2 flex-grow min-w-0">
                  <div 
                    draggable 
                    onDragStart={onColumnDragStart}
                    className="cursor-grab active:cursor-grabbing text-[--color-text-secondary] hover:text-[--color-primary] -ml-2 p-1"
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
                          <button onClick={handleTitleSave} className="text-green-600 hover:text-green-700 p-1"><CheckIcon /></button>
                          <button onClick={() => { setTitleInputValue(column.title); setIsEditingTitle(false); }} className="text-red-500 hover:text-red-600 p-1"><XIcon /></button>
                      </div>
                  ) : (
                      <div className="flex items-center gap-2 flex-grow min-w-0 group/title cursor-pointer" onClick={() => setIsEditingTitle(true)} title="Click to rename">
                          <h2 className="text-lg font-bold truncate" style={titleStyle}>{column.title}</h2>
                          <button 
                             className="opacity-0 group-hover/title:opacity-100 text-[--color-text-secondary] hover:text-[--color-primary] transition-opacity"
                             aria-label="Rename column"
                          >
                              <PencilIcon />
                          </button>
                      </div>
                  )}
              </div>

              <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                <div className="relative group/picker">
                    <button 
                        onClick={() => setShowColorPicker(!showColorPicker)}
                        className="p-1.5 text-[--color-text-secondary] hover:text-[--color-text-primary] rounded-md opacity-0 group-hover/header:opacity-100 transition-opacity"
                        title="Change Color"
                    >
                        <PaletteIcon />
                    </button>
                    {showColorPicker && (
                         <div className="absolute top-full right-0 mt-2 p-2 bg-white shadow-xl rounded-lg z-10 border border-gray-200">
                             <input 
                                type="color" 
                                value={column.color}
                                onChange={(e) => onColorChange(e.target.value)}
                                className="w-8 h-8 cursor-pointer rounded overflow-hidden"
                                title="Pick a color"
                             />
                             <div className="text-xs text-center mt-1 text-gray-500" onClick={() => setShowColorPicker(false)}>Close</div>
                         </div>
                    )}
                </div>

                {!column.isDefault && (
                    <button 
                        onClick={onDeleteColumn}
                        className="p-1.5 text-[--color-text-secondary] hover:text-red-500 rounded-md opacity-0 group-hover/header:opacity-100 transition-opacity"
                        title="Delete Column"
                    >
                        <TrashIcon />
                    </button>
                )}

                {column.title === 'In Progress' && (
                  <span className={`text-xs font-semibold ${isWipLimitReached ? 'text-red-500' : 'text-[--color-text-secondary]'}`}>
                      {tasks.length}/{WIP_LIMIT}
                  </span>
                )}
                <span 
                    className="px-3 py-1 text-sm font-semibold rounded-full bg-white/50 text-[--color-text-primary]"
                >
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
            
            {/* Click outside listener for color picker */}
            {showColorPicker && (
                <div className="fixed inset-0 z-0" onClick={() => setShowColorPicker(false)}></div>
            )}
        </div>
    );
};