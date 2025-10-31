import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { saveSession, getUniqueProjects } from '../lib/sessions';
import '../styles/forms.css';

type TimerIslandProps = {
  onStop?: (payload: { taskName: string; project?: string; tags: string[]; notes?: string; startTime: Date; endTime: Date; durationMinutes: number; }) => void;
};

export default function TimerIsland({ onStop }: TimerIslandProps) {
  const [project, setProject] = useState('');
  const [taskInput, setTaskInput] = useState('');
  const [tasks, setTasks] = useState<string[]>([]);
  const [projectOptions, setProjectOptions] = useState<string[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const intervalRef = useRef<number | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  function formatElapsed(seconds: number) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    const hh = hours.toString().padStart(2, '0');
    const mm = minutes.toString().padStart(2, '0');
    const ss = secs.toString().padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  const display = useMemo(() => formatElapsed(elapsedSeconds), [elapsedSeconds]);

  useEffect(() => {
    // Load project options from Supabase
    getUniqueProjects()
      .then((projects) => {
        // Filter out null or empty values and store unique list
        const uniqueProjects = Array.from(new Set(projects.filter(p => p && p.trim() !== '')));
        setProjectOptions(uniqueProjects.sort());
      })
      .catch(console.error);
    
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // Reload project options after saving a session
  useEffect(() => {
    if (!isRunning && !isPaused && startTime === null) {
      getUniqueProjects()
        .then((projects) => {
          const uniqueProjects = Array.from(new Set(projects.filter(p => p && p.trim() !== '')));
          setProjectOptions(uniqueProjects.sort());
        })
        .catch(console.error);
    }
  }, [isRunning, isPaused, startTime]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [isDropdownOpen]);

  useEffect(() => {
    if (isRunning && !isPaused) {
      intervalRef.current = window.setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, isPaused]);

  function handleStart() {
    setIsRunning(true);
    setIsPaused(false);
    setStartTime(new Date());
    setElapsedSeconds(0);
  }

  function handlePause() {
    if (!isRunning) return;
    setIsPaused(true);
    setIsRunning(false);
  }

  function handleResume() {
    if (isPaused) {
      setIsPaused(false);
      setIsRunning(true);
    }
  }

  function handleAddTask() {
    if (!taskInput.trim()) return;
    setTasks((prev) => [...prev, taskInput.trim()]);
    setTaskInput('');
  }

  function handleRemoveTask(index: number) {
    setTasks((prev) => prev.filter((_, i) => i !== index));
  }

  function handleProjectSelect(selectedProject: string) {
    setProject(selectedProject);
    setIsDropdownOpen(false);
    // Focus back on input after selection
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }

  function handleToggleDropdown() {
    if (!isRunning && !isPaused) {
      setIsDropdownOpen(!isDropdownOpen);
    }
  }

  async function handleStop() {
    if (!startTime) return;

    // Check if project name is empty
    if (!project.trim()) {
      alert('Please enter a project name before ending the session.');
      return;
    }

    const endTime = new Date();
    const durationMinutes = Math.max(1, Math.round(elapsedSeconds / 60));

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsRunning(false);
    setIsPaused(false);

    // Prepare payload for saving
    const sessionPayload = {
      project: project.trim(),
      tasks: tasks.length > 0 ? tasks : [],
      start_time: startTime.toISOString(),
      end_time: endTime.toISOString(),
      duration: durationMinutes,
    };

    if (onStop) {
      onStop({
        taskName: `Session for ${project.trim()}`,
        project: sessionPayload.project,
        tags: tasks,
        notes: tasks.length > 0 ? `Tasks: ${tasks.join(', ')}` : undefined,
        startTime,
        endTime,
        durationMinutes,
      });
    }

    try {
      await saveSession(sessionPayload);

      // Reset all state
      setElapsedSeconds(0);
      setStartTime(null);
      setProject('');
      setTasks([]);
      setTaskInput('');
      
      // Reload project options to include the new project
      getUniqueProjects()
        .then((projects) => {
          const uniqueProjects = Array.from(new Set(projects.filter(p => p && p.trim() !== '')));
          setProjectOptions(uniqueProjects.sort());
        })
        .catch(console.error);
      
      window.location.reload();
    } catch (error) {
      console.error('Error saving session:', error);
      alert(`Failed to save session: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  return (
    <div className="stat-card timer-stat-card">
      <div className="stat-card-header">
        <h3 className="stat-card-title">Active Timer</h3>
      </div>

      <form>
        {/* Project Name Input at Top - Hybrid Text Input with Dropdown */}
        <div className="form-field">
          <label htmlFor="timer-project" className="form-field-label form-field-required">
            Project Name
          </label>
          <div ref={dropdownRef} className="project-input-wrapper">
            <input
              ref={inputRef}
              id="timer-project"
              type="text"
              placeholder="Enter project name"
              value={project}
              onChange={(e) => setProject(e.target.value)}
              onFocus={() => {
                if (projectOptions.length > 0 && !isRunning && !isPaused) {
                  setIsDropdownOpen(true);
                }
              }}
              disabled={isRunning || isPaused}
              autoComplete="off"
              className="project-input"
            />
            {projectOptions.length > 0 && (
              <button
                type="button"
                className="project-dropdown-toggle"
                onClick={handleToggleDropdown}
                disabled={isRunning || isPaused}
                aria-label="Toggle project dropdown"
                aria-expanded={isDropdownOpen}
              >
                <ChevronDown size={20} />
              </button>
            )}
            {isDropdownOpen && projectOptions.length > 0 && (
              <div className="project-dropdown">
                {projectOptions
                  .filter((proj) => 
                    !project || proj.toLowerCase().includes(project.toLowerCase())
                  )
                  .map((proj) => (
                    <div
                      key={proj}
                      className="project-dropdown-item"
                      onClick={() => handleProjectSelect(proj)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleProjectSelect(proj);
                        }
                      }}
                    >
                      {proj}
                    </div>
                  ))}
                {projectOptions.filter((proj) => 
                  !project || proj.toLowerCase().includes(project.toLowerCase())
                ).length === 0 && (
                  <div className="project-dropdown-item project-dropdown-empty">
                    No matching projects
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Timer Display */}
        <div className="timer-display">
          <div className="timer-time" style={{ fontFamily: 'var(--font-display)' }}>
            {display}
          </div>
          <div className="timer-status">
            {startTime ? `Started at ${startTime.toLocaleTimeString()}` : 'Ready to start'}
          </div>
        </div>

        {/* Timer Controls */}
        <div className="timer-controls">
          {!isRunning && !isPaused && (
            <button
              type="button"
              className="btn-timer btn-timer-start"
              onClick={handleStart}
              disabled={!project.trim()}
            >
              Start Work!
            </button>
          )}
          {isRunning && (
            <>
              <button type="button" className="btn-timer btn-timer-pause" onClick={handlePause}>
                Pause
              </button>
              <button type="button" className="btn-timer btn-timer-end" onClick={handleStop}>
                End
              </button>
            </>
          )}
          {isPaused && (
            <>
              <button type="button" className="btn-timer btn-timer-resume" onClick={handleResume}>
                Resume
              </button>
              <button type="button" className="btn-timer btn-timer-end" onClick={handleStop}>
                End
              </button>
            </>
          )}
        </div>

        {/* Tasks Section */}
        {(isRunning || isPaused) && (
          <div className="tasks-section">
            <div className="tasks-header">
              <h4 className="tasks-title">Tasks</h4>
              <span className="tasks-count">{tasks.length}</span>
            </div>
            
            <div className="tasks-input-group">
              <input
                type="text"
                className="tasks-input"
                placeholder="Enter task description..."
                value={taskInput}
                onChange={(e) => setTaskInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTask();
                  }
                }}
              />
              <button
                type="button"
                className="btn btn-sm btn-primary tasks-add-btn"
                onClick={handleAddTask}
                disabled={!taskInput.trim()}
              >
                Add Task
              </button>
            </div>

            {tasks.length > 0 && (
              <div className="tasks-list">
                {tasks.map((task, index) => (
                  <div key={index} className="task-item">
                    <span className="task-text">{task}</span>
                    <button
                      type="button"
                      className="task-remove-btn"
                      onClick={() => handleRemoveTask(index)}
                      aria-label="Remove task"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </form>

      <style>{`
        .timer-stat-card {
          width: 100%;
          box-sizing: border-box;
        }
        form {
          display: flex;
          flex-direction: column;
          gap: var(--space-lg);
          width: 100%;
          box-sizing: border-box;
        }
        .project-input-wrapper {
          position: relative;
          width: 100%;
        }
        .project-input {
          width: 100%;
          padding: 0.625rem 2.5rem 0.625rem 0.875rem;
          font-family: var(--font-sans);
          font-size: var(--text-sm);
          color: var(--color-text);
          background: var(--color-bg-secondary);
          border: 1px solid var(--color-border);
          border-radius: 0.375rem;
          outline: none;
          transition: all var(--transition-fast);
        }
        .project-input:focus {
          border-color: var(--color-success);
          box-shadow: 0 0 0 3px var(--color-success-light);
          background: var(--color-surface);
        }
        .project-input:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          background: var(--color-surface);
        }
        .project-dropdown-toggle {
          position: absolute;
          right: 0.5rem;
          top: 50%;
          transform: translateY(-50%);
          background: transparent;
          border: none;
          cursor: pointer;
          padding: 0.25rem;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--color-muted);
          transition: color var(--transition-fast);
          border-radius: 0.25rem;
          min-width: 28px;
          min-height: 28px;
        }
        .project-dropdown-toggle:hover:not(:disabled) {
          color: var(--color-success);
          background: var(--color-success-light);
        }
        .project-dropdown-toggle:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .project-dropdown {
          position: absolute;
          top: calc(100% + 0.25rem);
          left: 0;
          right: 0;
          z-index: 10;
          width: 100%;
          max-height: 12rem;
          overflow-y: auto;
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: 0.375rem;
          box-shadow: var(--shadow-lg);
          animation: dropdownFadeIn 0.15s ease-out;
          margin-top: 0.25rem;
        }
        @keyframes dropdownFadeIn {
          from {
            opacity: 0;
            transform: translateY(-4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .project-dropdown-item {
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
          color: var(--color-text);
          cursor: pointer;
          transition: background-color var(--transition-fast);
          border-bottom: 1px solid var(--color-border);
        }
        .project-dropdown-item:last-child {
          border-bottom: none;
        }
        .project-dropdown-item:hover {
          background: var(--color-surface-hover);
        }
        .project-dropdown-item:focus {
          outline: none;
          background: var(--color-surface-hover);
        }
        .project-dropdown-empty {
          color: var(--color-muted);
          cursor: default;
        }
        .project-dropdown-empty:hover {
          background: transparent;
        }
        .timer-display {
          text-align: center;
          padding: var(--space-xl) 0;
          border-top: 1px solid var(--color-border);
          border-bottom: 1px solid var(--color-border);
          margin: 0;
        }
        .timer-time {
          font-size: 4rem;
          font-weight: 800;
          line-height: 1;
          background: var(--gradient-primary);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          letter-spacing: -0.04em;
          margin-bottom: var(--space-sm);
        }
        .timer-status {
          font-size: var(--text-sm);
          color: var(--color-muted);
          font-weight: 500;
        }
        .timer-controls {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-md);
        }
        .btn-timer {
          flex: 1;
          max-width: 50%;
          padding: 0.875rem 2rem;
          font-size: var(--text-base);
          font-weight: 600;
          border: none;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all var(--transition-fast);
          font-family: var(--font-sans);
        }
        .btn-timer:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .btn-timer-start {
          background: var(--color-success);
          color: white;
          box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.4);
        }
        .btn-timer-start:hover:not(:disabled) {
          background: #16a34a;
          box-shadow: 0 0 20px rgba(34, 197, 94, 0.4);
        }
        .btn-timer-resume {
          background: var(--color-success);
          color: white;
          box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.4);
        }
        .btn-timer-resume:hover {
          background: #16a34a;
          box-shadow: 0 0 20px rgba(34, 197, 94, 0.4);
        }
        .btn-timer-pause {
          background: var(--color-warning);
          color: white;
          box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.4);
        }
        .btn-timer-pause:hover {
          background: #d97706;
          box-shadow: 0 0 20px rgba(245, 158, 11, 0.4);
        }
        .btn-timer-end {
          background: var(--color-danger);
          color: white;
          box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4);
        }
        .btn-timer-end:hover {
          background: #dc2626;
          box-shadow: 0 0 20px rgba(239, 68, 68, 0.4);
        }
        .tasks-section {
          margin-top: var(--space-lg);
          padding-top: var(--space-lg);
          border-top: 1px solid var(--color-border);
        }
        .tasks-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-md);
        }
        .tasks-title {
          font-size: var(--text-lg);
          font-weight: 600;
          color: var(--color-text);
          margin: 0;
        }
        .tasks-count {
          padding: 0.25rem 0.625rem;
          background: var(--color-accent-light);
          border: 1px solid var(--color-accent);
          border-radius: var(--radius-full);
          font-size: var(--text-xs);
          font-weight: 600;
          color: var(--color-accent);
        }
        .tasks-input-group {
          display: flex;
          gap: var(--space-sm);
          margin-bottom: var(--space-md);
        }
        .tasks-input {
          flex: 1;
          width: 100%;
          padding: 0.875rem 1rem;
          font-family: var(--font-sans);
          font-size: var(--text-sm);
          color: var(--color-text);
          background: var(--color-bg-secondary);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          outline: none;
          transition: all var(--transition-fast);
        }
        .tasks-input:hover {
          border-color: var(--color-border-hover);
        }
        .tasks-input:focus {
          border-color: var(--color-accent);
          box-shadow: 0 0 0 3px var(--color-accent-light);
          background: var(--color-surface);
        }
        .tasks-input::placeholder {
          color: var(--color-muted-light);
        }
        .tasks-add-btn {
          padding: 0.625rem 1rem;
          font-size: var(--text-sm);
          white-space: nowrap;
        }
        .tasks-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-sm);
        }
        .task-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--space-sm) var(--space-md);
          background: var(--color-bg-secondary);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          transition: all var(--transition-fast);
        }
        .task-item:hover {
          border-color: var(--color-border-hover);
        }
        .task-text {
          flex: 1;
          font-size: var(--text-sm);
          color: var(--color-text-secondary);
        }
        .task-remove-btn {
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: transparent;
          border: none;
          border-radius: var(--radius-sm);
          color: var(--color-muted);
          cursor: pointer;
          font-size: 1.25rem;
          line-height: 1;
          transition: all var(--transition-fast);
          padding: 0;
        }
        .task-remove-btn:hover {
          background: var(--color-danger-light);
          color: var(--color-danger);
        }
        .btn-sm {
          padding: 0.5rem 0.875rem;
          font-size: var(--text-sm);
        }
        @media (max-width: 640px) {
          form {
            gap: var(--space-md);
          }
          .timer-display {
            padding: var(--space-lg) 0;
          }
          .timer-time {
            font-size: 3rem;
          }
          .timer-controls {
            flex-direction: row;
            width: 100%;
            gap: var(--space-sm);
          }
          .btn-timer {
            flex: 1;
            max-width: 50%;
            min-width: unset;
            padding: 0.75rem 1.5rem;
          }
          .tasks-section {
            margin-top: var(--space-md);
            padding-top: var(--space-md);
          }
          .tasks-input-group {
            flex-direction: column;
            gap: var(--space-xs);
          }
          .tasks-add-btn {
            width: 100%;
          }
          .timer-stat-card {
            padding: var(--space-lg);
          }
          .project-input {
            padding: 0.75rem 2.75rem 0.75rem 1rem;
          }
          .project-dropdown-toggle {
            min-width: 36px;
            min-height: 36px;
            padding: 0.375rem;
          }
          .project-dropdown-item {
            padding: 0.75rem 1rem;
            min-height: 44px;
            display: flex;
            align-items: center;
          }
        }
      `}</style>
    </div>
  );
}
