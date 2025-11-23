
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Board } from './components/Board';
import { AddTaskForm } from './components/AddTaskForm';
import { Header } from './components/Header';
import { Task, TaskStatus, TimerState, DEFAULT_COLUMNS, TaskPriority, Column, BudgetState, Transaction, Habit, HabitCompletions, BackupData } from './types';
import { FocusMode } from './components/FocusMode';
import { Confetti } from './components/Confetti';
import { MiniTimer } from './components/MiniTimer';
import { ConfirmationModal } from './components/ConfirmationModal';
import { AddColumn } from './components/AddColumn';
import { BudgetTracker } from './components/BudgetTracker';
import { HabitTracker } from './components/HabitTracker';
import { EditTaskModal } from './components/EditTaskModal';
import { useStorage } from './hooks/useStorage';
import { telegramService } from './services/telegramService';
import { useTheme } from './contexts/ThemeContext';

const WIP_LIMIT = 3;

const initialTimerState: TimerState = {
  isActive: false,
  timeRemaining: 25 * 60,
  mode: 'work',
  workDuration: 25,
  breakDuration: 5,
  taskId: null,
  lastTick: null,
};

const DEFAULT_BUDGET_STATE: BudgetState = {
    isSetup: false,
    currentBalance: 0,
    totalSavings: 0,
    currency: 'USD',
    income: { amount: 2000, dayOfMonth: 1 },
    categories: [],
    plan: {},
    lastIncomeAppliedMonth: null
};

const App: React.FC = () => {
  // Use custom hook for persistent storage
  const [tasks, setTasks, tasksLoaded] = useStorage<Task[]>('adhdManagerTasks', []);
  // We now store Column[] instead of string[]
  const [columns, setColumns, columnsLoaded] = useStorage<Column[]>('adhdManagerColumns', DEFAULT_COLUMNS);
  const [budgetState, setBudgetState] = useStorage<BudgetState>('adhdManagerBudgetState', DEFAULT_BUDGET_STATE);
  const [transactions, setTransactions] = useStorage<Transaction[]>('adhdManagerTransactions', []);
  const [habits, setHabits] = useStorage<Habit[]>('adhdManagerHabits', []);
  const [habitCompletions, setHabitCompletions] = useStorage<HabitCompletions>('adhdManagerHabitCompletions', {});
  
  // Legacy support state (to read old 'statuses' key if 'columns' doesn't exist yet)
  const [legacyStatuses, setLegacyStatuses] = useStorage<string[]>('adhdManagerStatuses', []);

  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [draggedColumnIndex, setDraggedColumnIndex] = useState<number | null>(null);
  const [focusedTask, setFocusedTask] = useState<Task | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [timerState, setTimerState] = useState<TimerState>(initialTimerState);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [pendingMove, setPendingMove] = useState<{ task: Task; newStatus: TaskStatus } | null>(null);
  const [view, setView] = useState<'tasks' | 'budget' | 'habits'>('tasks');

  // Backup State
  const [backupStatus, setBackupStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [lastBackupHash, setLastBackupHash] = useState<string>('');
  const { theme, setTheme } = useTheme();

  // Ref to access current state in intervals without dependency loops
  const timerStateRef = useRef(timerState);
  
  useEffect(() => {
    timerStateRef.current = timerState;
  }, [timerState]);

  // --- TELEGRAM RESTORE ON MOUNT ---
  useEffect(() => {
      const restoreFromTelegram = async () => {
          console.log("Checking for cloud backup...");
          const backupData = await telegramService.getLatestBackup();
          if (backupData) {
              console.log("Backup found, checking timestamps...");
              
              setTasks(backupData.tasks || []);
              setColumns(backupData.columns || DEFAULT_COLUMNS);
              // Safe merge for budget state
              setBudgetState({
                  ...DEFAULT_BUDGET_STATE,
                  ...(backupData.budgetState || {})
              });
              setTransactions(backupData.transactions || []);
              setHabits(backupData.habits || []);
              setHabitCompletions(backupData.habitCompletions || {});
              if(backupData.theme) setTheme(backupData.theme as any);
              
              setLastBackupHash(JSON.stringify(backupData));
              setBackupStatus('saved');
              console.log("Restored from Cloud.");
          }
      };
      
      // Run once on mount
      restoreFromTelegram();
  }, []); // Empty dependency array = run once

  // --- TELEGRAM AUTO BACKUP ---
  const performBackup = useCallback(async () => {
      // Gather current data
      const currentData: BackupData = {
          tasks,
          columns,
          budgetState,
          transactions,
          habits,
          habitCompletions,
          theme,
          timestamp: Date.now()
      };

      const currentHash = JSON.stringify({ ...currentData, timestamp: 0 }); // Exclude timestamp from hash comparison
      const lastHash = lastBackupHash ? JSON.parse(lastBackupHash) : null;
      const lastHashNormalized = lastHash ? JSON.stringify({ ...lastHash, timestamp: 0 }) : '';

      if (currentHash === lastHashNormalized) {
          // No changes detected
          return; 
      }

      setBackupStatus('saving');
      console.log("Backing up to Telegram...");
      const messageId = await telegramService.uploadBackup(currentData);
      
      if (messageId) {
          await telegramService.pinMessage(messageId);
          setLastBackupHash(JSON.stringify(currentData));
          setBackupStatus('saved');
          setTimeout(() => setBackupStatus('idle'), 3000); // Reset status after 3s
      } else {
          setBackupStatus('error');
      }
  }, [tasks, columns, budgetState, transactions, habits, habitCompletions, theme, lastBackupHash]);

  // Interval for Auto-Backup (every 5 minutes)
  useEffect(() => {
      const intervalId = setInterval(() => {
          performBackup();
      }, 5 * 60 * 1000); // 5 minutes

      return () => clearInterval(intervalId);
  }, [performBackup]);


  // --- MIGRATION LOGIC ---
  useEffect(() => {
    if (tasksLoaded && tasks.length > 0) {
        // Check if any task needs migration (missing new fields or old string priority)
        const needsMigration = tasks.some(t => 
            t.estimatedPomodoros === undefined || 
            t.completedPomodoros === undefined || 
            t.totalTimeSpent === undefined ||
            t.priority === undefined ||
            typeof t.priority === 'string'
        );

        if (needsMigration) {
            const parsed = tasks.map((t: any) => {
                let priorityVal: TaskPriority = 3;
                if (typeof t.priority === 'string') {
                     if (t.priority === 'High') priorityVal = 1;
                     else if (t.priority === 'Low') priorityVal = 5;
                     else priorityVal = 3;
                } else if (typeof t.priority === 'number') {
                    priorityVal = t.priority as TaskPriority;
                }

                return {
                    ...t,
                    estimatedPomodoros: t.estimatedPomodoros || 1,
                    completedPomodoros: t.completedPomodoros || 0,
                    totalTimeSpent: t.totalTimeSpent || 0,
                    description: t.description || '',
                    priority: priorityVal
                };
            });
            setTasks(parsed);
        }
    }
  }, [tasksLoaded]);

  // Migration for Columns: Convert string[] statuses to Column[]
  useEffect(() => {
      if (columnsLoaded && legacyStatuses && legacyStatuses.length > 0) {
          const hasCustomLegacy = legacyStatuses.some(s => !['To Do', 'In Progress', 'Done'].includes(s));
          const isColumnsDefault = columns.length === 3 && columns.every(c => c.isDefault);

          if (hasCustomLegacy && isColumnsDefault) {
              const newCols: Column[] = legacyStatuses.map(statusTitle => {
                  const existingDefault = DEFAULT_COLUMNS.find(c => c.title === statusTitle);
                  if (existingDefault) return existingDefault;
                  
                  return {
                      id: `col-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                      title: statusTitle,
                      color: '#9ca3af', // Default gray for migrated custom columns
                      isDefault: false
                  };
              });
              setColumns(newCols);
              setLegacyStatuses([]);
          }
      }
  }, [columnsLoaded, legacyStatuses]);


  // Audio Context and Sound Logic
  useEffect(() => {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContext) {
        setAudioContext(new AudioContext());
    }
  }, []);

  const playSound = useCallback(() => {
    if (!audioContext) return;
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(440, audioContext.currentTime);
    gainNode.gain.setValueAtTime(0.5, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 1);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 1);
  }, [audioContext]);

  // Helper to commit time to task
  const commitTime = useCallback((taskId: string, durationInMinutes: number, completedSession: boolean) => {
      setTasks(prevTasks => prevTasks.map(t => {
          if (t.id === taskId) {
              return {
                  ...t,
                  totalTimeSpent: (t.totalTimeSpent || 0) + durationInMinutes,
                  completedPomodoros: completedSession ? (t.completedPomodoros || 0) + 1 : (t.completedPomodoros || 0)
              };
          }
          return t;
      }));
      
      setFocusedTask(prev => {
          if (prev && prev.id === taskId) {
              return {
                  ...prev,
                  totalTimeSpent: (prev.totalTimeSpent || 0) + durationInMinutes,
                  completedPomodoros: completedSession ? (prev.completedPomodoros || 0) + 1 : (prev.completedPomodoros || 0)
              };
          }
          return prev;
      });
  }, [setTasks]);

  // Timer Countdown Logic
  useEffect(() => {
    let interval: number | undefined = undefined;

    if (timerState.isActive && timerState.timeRemaining > 0) {
        interval = window.setInterval(() => {
            const now = Date.now();
            setTimerState(prev => ({ 
                ...prev, 
                timeRemaining: prev.timeRemaining - 1,
                lastTick: now 
            }));
        }, 1000);
    } else if (timerState.isActive && timerState.timeRemaining === 0) {
        playSound();
        const currentMode = timerState.mode;
        const taskId = timerState.taskId;

        if (currentMode === 'work' && taskId) {
             commitTime(taskId, timerState.workDuration, true);
        }

        if (currentMode === 'work') {
            alert("Great job! Take a short break.");
            setTimerState(prev => ({
                ...prev,
                isActive: false, 
                mode: 'break',
                timeRemaining: prev.breakDuration * 60,
                lastTick: null
            }));
        } else {
            alert("Break over! Ready to focus again?");
            setTimerState(prev => ({
                ...prev,
                isActive: false, 
                mode: 'work',
                timeRemaining: prev.workDuration * 60,
                lastTick: null
            }));
        }
    }

    return () => clearInterval(interval);
  }, [timerState.isActive, timerState.timeRemaining, timerState.mode, playSound, timerState.workDuration, timerState.breakDuration, commitTime, timerState.taskId]);


  const handleAddTask = (title: string, estimatedPomodoros: number, priority: TaskPriority) => {
    if (title.trim()) {
      const newTask: Task = {
        id: Date.now().toString(),
        title,
        status: 'To Do',
        subtasks: [],
        estimatedPomodoros,
        completedPomodoros: 0,
        totalTimeSpent: 0,
        priority
      };
      setTasks(prevTasks => [...prevTasks, newTask]);
    }
  };

  const updateTask = useCallback((updatedTask: Task) => {
    setTasks(prevTasks => prevTasks.map(task => (task.id === updatedTask.id ? updatedTask : task)));
    if (focusedTask && focusedTask.id === updatedTask.id) {
        setFocusedTask(updatedTask);
    }
  }, [focusedTask, setTasks]);

  const deleteTask = useCallback((taskId: string) => {
    setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
    if (timerState.taskId === taskId) {
      setTimerState(initialTimerState);
    }
  }, [timerState.taskId, setTasks]);
  
  // Task Drag and Drop
  const handleTaskDragStart = (taskId: string) => {
    setDraggedTaskId(taskId);
  };
  
  const handleTaskDrop = (newStatus: TaskStatus) => {
    if (draggedColumnIndex !== null) return;
    
    if (!draggedTaskId) return;

    const taskToMove = tasks.find(t => t.id === draggedTaskId);
    if (!taskToMove || taskToMove.status === newStatus) {
        setDraggedTaskId(null);
        return;
    }

    if (newStatus === 'In Progress' && tasks.filter(t => t.status === 'In Progress').length >= WIP_LIMIT) {
        alert(`Focus on your current tasks! You can only have ${WIP_LIMIT} items in progress at a time.`);
        setDraggedTaskId(null);
        return;
    }

    setPendingMove({ task: taskToMove, newStatus });
    setDraggedTaskId(null);
  };

  // Column Drag and Drop
  const handleColumnDragStart = (e: React.DragEvent, index: number) => {
      setDraggedColumnIndex(index);
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('application/adhd-column', index.toString());
  };

  const handleColumnDragOver = (e: React.DragEvent, index: number) => {
      if (e.dataTransfer.types.includes('application/adhd-column')) {
          e.preventDefault();
      }
  };

  const handleColumnDrop = (e: React.DragEvent, dropIndex: number) => {
      const dragIndexStr = e.dataTransfer.getData('application/adhd-column');
      if (!dragIndexStr) return;

      const dragIndex = parseInt(dragIndexStr, 10);
      if (isNaN(dragIndex) || dragIndex === dropIndex) {
          setDraggedColumnIndex(null);
          return;
      }

      setColumns(prev => {
          const newCols = [...prev];
          const [movedCol] = newCols.splice(dragIndex, 1);
          newCols.splice(dropIndex, 0, movedCol);
          return newCols;
      });
      
      setDraggedColumnIndex(null);
  };

  const handleRenameStatus = (oldName: string, newName: string) => {
      const trimmedNew = newName.trim();
      if (!trimmedNew || trimmedNew === oldName) return;
      
      if (columns.some(c => c.title.toLowerCase() === trimmedNew.toLowerCase())) {
          alert(`A column named "${trimmedNew}" already exists.`);
          return;
      }

      setColumns(prev => prev.map(c => c.title === oldName ? { ...c, title: trimmedNew } : c));
      setTasks(prev => prev.map(t => t.status === oldName ? { ...t, status: trimmedNew } : t));
      
      if (pendingMove && pendingMove.newStatus === oldName) {
          setPendingMove({ ...pendingMove, newStatus: trimmedNew });
      }
  };

  const handleColorChange = (columnId: string, newColor: string) => {
      setColumns(prev => prev.map(c => c.id === columnId ? { ...c, color: newColor } : c));
  };

  const handleDeleteColumn = (columnId: string) => {
      const columnToDelete = columns.find(c => c.id === columnId);
      if (!columnToDelete) return;

      if (columnToDelete.isDefault) {
          alert("Default columns cannot be deleted.");
          return;
      }

      const tasksInColumn = tasks.filter(t => t.status === columnToDelete.title);
      if (tasksInColumn.length > 0) {
          if (!window.confirm(`This column contains ${tasksInColumn.length} tasks. If you delete it, the tasks will be removed. Continue?`)) {
              return;
          }
          // Remove tasks in that column
          setTasks(prev => prev.filter(t => t.status !== columnToDelete.title));
      }

      setColumns(prev => prev.filter(c => c.id !== columnId));
  };

  const handleConfirmMove = () => {
    if (!pendingMove) return;
    const { task, newStatus } = pendingMove;

    if (newStatus === 'Done' && task.status !== 'Done') {
        setShowConfetti(true);
    }

    updateTask({ ...task, status: newStatus });
    setPendingMove(null);
  };

  const handleCancelMove = () => {
    setPendingMove(null);
  };
  
  const handleAddStatus = (name: string) => {
    if (name.trim() && !columns.find(c => c.title.toLowerCase() === name.trim().toLowerCase())) {
        const newColumn: Column = {
            id: `col-${Date.now()}`,
            title: name.trim(),
            color: '#' + Math.floor(Math.random()*16777215).toString(16), // Random hex color
            isDefault: false
        };
        setColumns(prev => [...prev, newColumn]);
    } else {
        alert(`A column named "${name}" already exists or is empty.`);
    }
  };

  const handleToggleTimer = () => {
      if (audioContext && audioContext.state === 'suspended') {
          audioContext.resume();
      }

      if (!timerState.isActive) {
          const taskIdToFocus = focusedTask?.id || timerState.taskId;
          if (taskIdToFocus) {
              const task = tasks.find(t => t.id === taskIdToFocus);
              if (task && task.status === 'To Do') {
                  updateTask({ ...task, status: 'In Progress' });
              }
          }
      }

      setTimerState(prev => {
          const newState = { 
              ...prev, 
              isActive: !prev.isActive,
              taskId: !prev.isActive && focusedTask ? focusedTask.id : prev.taskId,
              lastTick: !prev.isActive ? Date.now() : null
          };
          return newState;
      });
  };

  const handleResetTimer = () => {
      setTimerState(prev => ({
          ...initialTimerState,
          workDuration: prev.workDuration,
          breakDuration: prev.breakDuration,
          timeRemaining: prev.workDuration * 60,
      }));
  };

  const handleSetTimerDurations = (newDurations: { work?: number; break?: number }) => {
      setTimerState(prev => {
          const newWork = newDurations.work ?? prev.workDuration;
          const newBreak = newDurations.break ?? prev.breakDuration;
          
          let newTimeRemaining = prev.timeRemaining;
          if (!prev.isActive) {
              newTimeRemaining = prev.mode === 'work' ? newWork * 60 : newBreak * 60;
          }

          return {
              ...prev,
              workDuration: newWork,
              breakDuration: newBreak,
              timeRemaining: newTimeRemaining,
          };
      });
  };

  const handleMiniTimerClick = () => {
      if (!timerState.isActive) {
          handleToggleTimer();
      } else {
          const taskToFocus = tasks.find(t => t.id === timerState.taskId);
          if (taskToFocus) {
              setFocusedTask(taskToFocus);
          }
      }
  };

  const renderView = () => {
    if (view === 'tasks' && !tasksLoaded) {
        return <div className="flex justify-center p-12 text-[--color-text-secondary]">Loading tasks...</div>;
    }

    switch(view) {
      case 'tasks':
        return (
          <>
            <div className="max-w-7xl mx-auto mb-8">
              <AddTaskForm onAddTask={handleAddTask} />
            </div>
            <div className="max-w-full px-4 sm:px-6 lg:px-8">
              <div className="flex space-x-6 overflow-x-auto pb-4 min-h-[500px]">
                  {columns.map((column, index) => (
                      <div 
                          key={column.id} 
                          onDragOver={(e) => handleColumnDragOver(e, index)}
                          onDrop={(e) => handleColumnDrop(e, index)}
                          className={`w-80 md:w-96 flex-shrink-0 transition-transform duration-200 ${draggedColumnIndex === index ? 'opacity-40 scale-95' : 'opacity-100'}`}
                      >
                          <Board
                              column={column}
                              tasks={tasks.filter(task => task.status === column.title)}
                              updateTask={updateTask}
                              deleteTask={deleteTask}
                              onDragStart={handleTaskDragStart}
                              onDrop={() => handleTaskDrop(column.title)}
                              isDraggingOver={!!draggedTaskId}
                              onFocusTask={setFocusedTask}
                              onEditTask={setEditingTask}
                              onRename={(newName) => handleRenameStatus(column.title, newName)}
                              onColumnDragStart={(e) => handleColumnDragStart(e, index)}
                              onDeleteColumn={() => handleDeleteColumn(column.id)}
                              onColorChange={(newColor) => handleColorChange(column.id, newColor)}
                          />
                      </div>
                  ))}
                  <div className="w-80 md:w-96 flex-shrink-0">
                      <AddColumn onAddColumn={handleAddStatus} />
                  </div>
              </div>
            </div>
          </>
        );
      case 'budget':
        return (
          <div className="max-w-7xl mx-auto">
             <BudgetTracker />
          </div>
        );
      case 'habits':
         return (
          <div className="max-w-7xl mx-auto">
             <HabitTracker />
          </div>
        );
      default:
        return null;
    }
  }

  return (
    <div className="min-h-screen text-[--color-text-primary] transition-colors duration-300">
      <Header 
        view={view} 
        setView={setView} 
        onManualBackup={performBackup}
        backupStatus={backupStatus}
      />
      <main className="p-4 sm:p-6 lg:p-8">
        {renderView()}
      </main>

      {pendingMove && (
        <ConfirmationModal 
            isOpen={!!pendingMove}
            onConfirm={handleConfirmMove}
            onCancel={handleCancelMove}
            taskTitle={pendingMove.task.title}
            newStatus={pendingMove.newStatus}
        />
      )}

      {editingTask && (
          <EditTaskModal 
              task={editingTask}
              isOpen={!!editingTask}
              onClose={() => setEditingTask(null)}
              onSave={(updated) => { updateTask(updated); }}
          />
      )}

      {focusedTask && (
        <FocusMode 
            task={focusedTask} 
            onClose={() => setFocusedTask(null)}
            updateTask={updateTask}
            timerState={timerState}
            onToggleTimer={handleToggleTimer}
            onResetTimer={handleResetTimer}
            onSetTimerDurations={handleSetTimerDurations}
        />
      )}
       
       {(timerState.taskId && !focusedTask && view === 'tasks') && (
        <MiniTimer
            timeRemaining={timerState.timeRemaining}
            mode={timerState.mode}
            isActive={timerState.isActive}
            onClick={handleMiniTimerClick}
        />
      )}
      <Confetti fire={showConfetti} onDone={() => setShowConfetti(false)} />
    </div>
  );
};

export default App;
