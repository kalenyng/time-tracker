import { useState, useEffect } from 'react';
import { saveSession, getUniqueProjects } from '../lib/sessions';
import '../styles/forms.css';

export default function TaskForm() {
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [projectSuggestions, setProjectSuggestions] = useState<string[]>([]);

  useEffect(() => {
    getUniqueProjects()
      .then(setProjectSuggestions)
      .catch(console.error);
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    const form = e.target as HTMLFormElement;
    const data = new FormData(form);

    try {
      const taskName = (data.get('task_name') as string) || '';
      const tasksValue = (data.get('tasks') as string) || '';
      const tasksArray = tasksValue.split(',').map(t => t.trim()).filter(Boolean);
      
      // Combine task_name as first task, then additional tasks
      const allTasks = taskName ? [taskName, ...tasksArray] : tasksArray;
      
      const notesValue = (data.get('notes') as string) || '';
      
      await saveSession({
        project: (data.get('project') as string) || '',
        tasks: allTasks.length > 0 ? allTasks : [taskName || 'Unnamed Task'],
        start_time: new Date().toISOString(),
        end_time: new Date().toISOString(),
        duration: Number(data.get('duration') || 0),
        notes: notesValue.trim() || undefined
      });
      
      setMessage({ text: 'Session saved successfully!', type: 'success' });
      form.reset();
      
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error) {
      console.error('Error saving session:', error);
      setMessage({ 
        text: error instanceof Error ? error.message : 'Failed to save session. Please try again.', 
        type: 'error' 
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="quick-add-form">
      <div className="quick-add-header">
        <div className="quick-add-icon">⏱️</div>
        <h3 className="quick-add-title">Quick Add Session</h3>
      </div>

      {message && (
        <div className={`auth-message ${message.type === 'success' ? 'auth-message-success' : 'auth-message-error'}`}>
          <div className="auth-message-content">
            {message.text}
          </div>
          <button
            className="auth-message-close"
            onClick={() => setMessage(null)}
            aria-label="Close"
          >
            ×
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="quick-add-grid">
          <div className="form-field">
            <label htmlFor="quick-project" className="form-field-label form-field-required">
              Project
            </label>
            <input
              id="quick-project"
              type="text"
              name="project"
              placeholder="e.g., Dashboard"
              required
              disabled={submitting}
              list="project-suggestions"
              autoComplete="off"
            />
            <datalist id="project-suggestions">
              {projectSuggestions.map((proj) => (
                <option key={proj} value={proj} />
              ))}
            </datalist>
          </div>

          <div className="form-field">
            <label htmlFor="quick-task" className="form-field-label form-field-required">
              Task Name
            </label>
            <input
              id="quick-task"
              type="text"
              name="task_name"
              placeholder="e.g., Fixed login bug"
              required
              disabled={submitting}
            />
          </div>

          <div className="form-field">
            <label htmlFor="quick-tasks" className="form-field-label">
              Additional Tasks (comma-separated)
            </label>
            <input
              id="quick-tasks"
              type="text"
              name="tasks"
              placeholder="e.g., task1, task2, task3 (each task will appear separately in the table)"
              disabled={submitting}
            />
          </div>

          <div className="form-field">
            <label htmlFor="quick-duration" className="form-field-label form-field-required">
              Duration (minutes)
            </label>
            <input
              id="quick-duration"
              type="number"
              name="duration"
              min="1"
              placeholder="e.g., 30"
              required
              disabled={submitting}
            />
          </div>
        </div>

        <div className="quick-add-row">
          <div className="form-field">
            <label htmlFor="quick-notes" className="form-field-label">
              Notes
            </label>
            <textarea
              id="quick-notes"
              name="notes"
              className="form-textarea"
              placeholder="Optional notes about this session"
              disabled={submitting}
            ></textarea>
          </div>
        </div>

        <div className="quick-add-actions">
          <div style={{ flex: 1 }}></div>
          <button
            type="submit"
            className={`btn btn-primary btn-submit ${submitting ? 'btn-loading' : ''}`}
            disabled={submitting}
          >
            {submitting ? 'Saving...' : 'Add Session'}
          </button>
        </div>
      </form>
    </div>
  );
}
