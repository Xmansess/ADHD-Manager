

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Board } from './components/Board';
import { AddTaskForm } from './components/AddTaskForm';
import { Header } from './components/Header';
import { Task, TaskStatus, TimerState, DEFAULT_STATUSES } from './types';
import { FocusMode } from './components/FocusMode';
import { Confetti } from './components/Confetti';
import { MiniTimer } from './components/MiniTimer';
import { ConfirmationModal } from './components/ConfirmationModal';
import { AddColumn } from './components/AddColumn';
import { BudgetTracker } from './components/BudgetTracker';
import { HabitTracker } from './components/HabitTracker';
import { EditTaskModal } from './components/EditTaskModal';
import { telegramService, AppData } from './services/telegramService';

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


const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [statuses, setStatuses] = useState<TaskStatus[]>([]);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [draggedColumnIndex, setDraggedColumnIndex] = useState<number | null>(null);
  const [focusedTask, setFocusedTask] = useState<Task | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [timerState, setTimerState] = useState<TimerState>(initialTimerState);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [pendingMove, setPendingMove] = useState<{ task: Task; newStatus: TaskStatus } | null>(null);
  const [view, setView] = useState<'tasks' | 'budget' | 'habits'>('tasks');
  
  // Telegram Sync State
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'error' | 'success'>('idle');
  const isHydrating = useRef(true); // Prevent uploads while loading data
  
  // Track the last successfully synced data string to detect changes
  const lastSyncedStringRef = useRef<string>('');
  const isSyncingRef = useRef(false); // To prevent overlapping intervals

  // Ref to access current state in intervals without dependency loops
  const timerStateRef = useRef(timerState);
  const tasksRef = useRef(tasks);

  useEffect(() => {
    timerStateRef.current = timerState;
  }, [timerState]);

  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  // Initial Load & Telegram Sync
  useEffect(() => {
    const initApp = async () => {
        setSyncStatus('syncing');
        isSyncingRef.current = true;
        try {
            // 1. Try to fetch from Telegram first (Download)
            const remoteData = await telegramService.getLatestBackup();
            
            if (remoteData) {
                console.log('Restoring from Telegram backup...');
                
                // Save the hash of what we just downloaded so we don't re-upload it immediately
                const { timestamp, ...dataToCompare } = remoteData;
                lastSyncedStringRef.current = JSON.stringify(dataToCompare);

                if (remoteData.tasks) setTasks(remoteData.tasks);
                if (remoteData.statuses) setStatuses(remoteData.statuses);
                if (remoteData.theme) localStorage.setItem('adhdManagerTheme', remoteData.theme); 
                
                if (remoteData.budgetState) localStorage.setItem('adhdManagerBudgetState', JSON.stringify(remoteData.budgetState));
                if (remoteData.transactions) localStorage.setItem('adhdManagerTransactions', JSON.stringify(remoteData.transactions));
                if (remoteData.habits) localStorage.setItem('adhdManagerHabits', JSON.stringify(remoteData.habits));
                if (remoteData.habitCompletions) localStorage.setItem('adhdManagerHabitCompletions', JSON.stringify(remoteData.habitCompletions));
                
                const localTasks = localStorage.getItem('adhdManagerTasks');
                if (!localTasks && remoteData.tasks) {
                     window.location.reload(); 
                     return;
                }
                setSyncStatus('success');
            } else {
                console.log('No Telegram backup found, checking local storage...');
                // Fallback to Local Storage logic
                const savedTasks = localStorage.getItem('adhdManagerTasks');
                if (savedTasks) {
                    const parsed = JSON.parse(savedTasks).map((t: any) => ({
                        ...t,
                        estimatedPomodoros: t.estimatedPomodoros || 1,
                        completedPomodoros: t.completedPomodoros || 0,
                        totalTimeSpent: t.totalTimeSpent || 0,
                        description: t.description || ''
                    }));
                    setTasks(parsed);
                }
                const savedStatuses = localStorage.getItem('adhdManagerStatuses');
                if (savedStatuses) {
                    setStatuses(JSON.parse(savedStatuses));
                } else {
                    setStatuses(DEFAULT_STATUSES);
                }
            }
        } catch (e) {
            console.error("Init Error", e);
            setSyncStatus('error');
        } finally {
            isHydrating.current = false;
            isSyncingRef.current = false;
        }
    };

    initApp();
  }, []);

  // 5-Minute Interval Sync
  // Runs every 5 minutes, gathers data from localStorage, compares with last sync, and uploads if different.
  useEffect(() => {
    const checkAndSync = async () => {
        // Don't sync if still loading initial data or if a sync is already in progress
        if (isHydrating.current || isSyncingRef.current) return;

        try {
            // Gather current state directly from LocalStorage to ensure we capture all component updates (Budget, Habits, etc.)
            const currentTasks = JSON.parse(localStorage.getItem('adhdManagerTasks') || '[]');
            const currentStatuses = JSON.parse(localStorage.getItem('adhdManagerStatuses') || '[]');
            const currentBudget = JSON.parse(localStorage.getItem('adhdManagerBudgetState') || 'null');
            const currentTrans = JSON.parse(localStorage.getItem('adhdManagerTransactions') || '[]');
            const currentHabits = JSON.parse(localStorage.getItem('adhdManagerHabits') || '[]');
            const currentHabitComp = JSON.parse(localStorage.getItem('adhdManagerHabitCompletions') || '{}');
            const currentTheme = localStorage.getItem('adhdManagerTheme') || 'neutral';

            const dataToCompare = {
                tasks: currentTasks,
                statuses: currentStatuses,
                budgetState: currentBudget,
                transactions: currentTrans,
                habits: currentHabits,
                habitCompletions: currentHabitComp,
                theme: currentTheme
            };

            const currentString = JSON.stringify(dataToCompare);

            // Only upload if the data content has changed since the last successful sync
            if (currentString !== lastSyncedStringRef.current) {
                console.log('Auto-Sync: Changes detected. Uploading to Telegram...');
                setSyncStatus('syncing');
                isSyncingRef.current = true;

                const uploadData: AppData = {
                    ...dataToCompare,
                    timestamp: new Date().toISOString()
                };

                const success = await telegramService.uploadBackup(uploadData);
                
                if (success) {
                    setSyncStatus('success');
                    lastSyncedStringRef.current = currentString;
                } else {
                    setSyncStatus('error');
                }
            } else {
                // console.log('Auto-Sync: No changes detected. Skipping.');
            }
        } catch (error) {
            console.error('Auto-Sync Error:', error);
            setSyncStatus('error');
        } finally {
            isSyncingRef.current = false;
        }
    };

    const INTERVAL_MS = 5 * 60 * 1000; // 5 Minutes
    const intervalId = setInterval(checkAndSync, INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, []); 

  useEffect(() => {
    localStorage.setItem('adhdManagerTasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('adhdManagerStatuses', JSON.stringify(statuses));
  }, [statuses]);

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
      
      // Also update focusedTask if it matches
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
  }, []);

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
        // Timer Finished
        playSound();
        const currentMode = timerState.mode;
        const taskId = timerState.taskId;

        // If a work session finished, update task stats
        if (currentMode === 'work' && taskId) {
             // Commit the full duration of the work session
             commitTime(taskId, timerState.workDuration, true);
        }

        if (currentMode === 'work') {
            alert("Great job! Take a short break.");
            setTimerState(prev => ({
                ...prev,
                isActive: false, // Stop the timer
                mode: 'break',
                timeRemaining: prev.breakDuration * 60,
                lastTick: null
            }));
        } else {
            alert("Break over! Ready to focus again?");
            setTimerState(prev => ({
                ...prev,
                isActive: false, // Stop the timer
                mode: 'work',
                timeRemaining: prev.workDuration * 60,
                lastTick: null
            }));
        }
    }

    return () => clearInterval(interval);
  }, [timerState.isActive, timerState.timeRemaining, timerState.mode, playSound, timerState.workDuration, timerState.breakDuration, commitTime, timerState.taskId]);


  const handleAddTask = (title: string, estimatedPomodoros: number) => {
    if (title.trim()) {
      const newTask: Task = {
        id: Date.now().toString(),
        title,
        status: 'To Do',
        subtasks: [],
        estimatedPomodoros,
        completedPomodoros: 0,
        totalTimeSpent: 0
      };
      setTasks(prevTasks => [...prevTasks, newTask]);
    }
  };

  const updateTask = useCallback((updatedTask: Task) => {
    setTasks(prevTasks => prevTasks.map(task => (task.id === updatedTask.id ? updatedTask : task)));
    if (focusedTask && focusedTask.id === updatedTask.id) {
        setFocusedTask(updatedTask);
    }
  }, [focusedTask]);

  const deleteTask = useCallback((taskId: string) => {
    setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
    if (timerState.taskId === taskId) {
      setTimerState(initialTimerState);
    }
  }, [timerState.taskId]);
  
  // Task Drag and Drop
  const handleTaskDragStart = (taskId: string) => {
    setDraggedTaskId(taskId);
  };
  
  const handleTaskDrop = (newStatus: TaskStatus) => {
    // If we are dragging a column, ignore this drop handler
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

      setStatuses(prev => {
          const newStatuses = [...prev];
          const [movedStatus] = newStatuses.splice(dragIndex, 1);
          newStatuses.splice(dropIndex, 0, movedStatus);
          return newStatuses;
      });
      
      setDraggedColumnIndex(null);
  };

  const handleRenameStatus = (oldName: string, newName: string) => {
      const trimmedNew = newName.trim();
      if (!trimmedNew || trimmedNew === oldName) return;
      
      if (statuses.some(s => s.toLowerCase() === trimmedNew.toLowerCase())) {
          alert(`A column named "${trimmedNew}" already exists.`);
          return;
      }

      setStatuses(prev => prev.map(s => s === oldName ? trimmedNew : s));
      setTasks(prev => prev.map(t => t.status === oldName ? { ...t, status: trimmedNew } : t));
      
      if (pendingMove && pendingMove.newStatus === oldName) {
          setPendingMove({ ...pendingMove, newStatus: trimmedNew });
      }
  };

  const handleDeleteStatus = (statusToDelete: string) => {
    const tasksInColumn = tasks.filter(t => t.status === statusToDelete);
    const confirmMessage = tasksInColumn.length > 0
        ? `Column "${statusToDelete}" contains ${tasksInColumn.length} tasks.\n\nDeleting this column will PERMANENTLY DELETE these tasks.\n\nAre you sure you want to continue?`
        : `Are you sure you want to delete the column "${statusToDelete}"?`;

    if (window.confirm(confirmMessage)) {
        // Remove tasks first
        if (tasksInColumn.length > 0) {
            setTasks(prev => prev.filter(t => t.status !== statusToDelete));
        }
        // Remove status
        setStatuses(prev => prev.filter(s => s !== statusToDelete));
    }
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
    if (name.trim() && !statuses.find(s => s.toLowerCase() === name.trim().toLowerCase())) {
        setStatuses(prev => [...prev, name.trim()]);
    } else {
        alert(`A column named "${name}" already exists or is empty.`);
    }
  };

  // Timer Control Handlers
  const handleToggleTimer = () => {
      if (audioContext && audioContext.state === 'suspended') {
          audioContext.resume();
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

  // Mini Timer click to start next phase
  const handleMiniTimerClick = () => {
      // If timer is not active, clicking should start it (Start Break/Start Focus)
      if (!timerState.isActive) {
          handleToggleTimer();
      } else {
          // If active, clicking opens the focus mode for the task
          const taskToFocus = tasks.find(t => t.id === timerState.taskId);
          if (taskToFocus) {
              setFocusedTask(taskToFocus);
          }
      }
  };

  const renderView = () => {
    switch(view) {
      case 'tasks':
        return (
          <>
            <div className="max-w-7xl mx-auto mb-8">
              <AddTaskForm onAddTask={handleAddTask} />
            </div>
            <div className="max-w-full px-4 sm:px-6 lg:px-8">
              <div className="flex space-x-6 overflow-x-auto pb-4 min-h-[500px]">
                  {statuses.map((status, index) => (
                      <div 
                          key={status} 
                          onDragOver={(e) => handleColumnDragOver(e, index)}
                          onDrop={(e) => handleColumnDrop(e, index)}
                          className={`w-80 md:w-96 flex-shrink-0 transition-transform duration-200 ${draggedColumnIndex === index ? 'opacity-40 scale-95' : 'opacity-100'}`}
                      >
                          <Board
                              status={status}
                              tasks={tasks.filter(task => task.status === status)}
                              updateTask={updateTask}
                              deleteTask={deleteTask}
                              onDragStart={handleTaskDragStart}
                              onDrop={() => handleTaskDrop(status)}
                              isDraggingOver={!!draggedTaskId}
                              onFocusTask={setFocusedTask}
                              onEditTask={setEditingTask}
                              onRename={(newName) => handleRenameStatus(status, newName)}
                              onDelete={() => handleDeleteStatus(status)}
                              onColumnDragStart={(e) => handleColumnDragStart(e, index)}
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
      <Header view={view} setView={setView} syncStatus={syncStatus} />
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
       
       {/* Show Mini Timer if (active OR has a taskId assigned and view is tasks) AND not in focus mode */}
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