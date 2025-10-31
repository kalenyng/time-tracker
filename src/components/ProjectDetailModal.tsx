import { useEffect } from 'react';
import type { Session } from '../lib/sessions';
import '../styles/modal.css';
import '../styles/table.css';

type ProjectDetailModalProps = {
  session: Session | null;
  isOpen: boolean;
  onClose: () => void;
};

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${mins}m`;
}

function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

export default function ProjectDetailModal({ session, isOpen, onClose }: ProjectDetailModalProps) {
  // Handle escape key
  useEffect(() => {
    if (!isOpen) return;

    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleEscape);
    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen || !session) {
    return null;
  }

  // Normalize tasks to array, splitting by commas
  // Handle both array and string formats, and split any comma-separated values
  let tasks: string[] = [];
  if (Array.isArray(session.tasks)) {
    // If it's an array, flatten it and split any comma-separated strings within
    tasks = session.tasks
      .flatMap(task => {
        if (typeof task === 'string') {
          return task.split(',').map(t => t.trim()).filter(Boolean);
        }
        return [String(task).trim()].filter(Boolean);
      });
  } else if (typeof session.tasks === 'string') {
    // If it's a string, split by commas
    tasks = session.tasks.split(',').map(t => t.trim()).filter(Boolean);
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content project-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{session.project || 'Uncategorized'}</h2>
          <button
            className="modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        <div className="modal-body">
          <div className="project-detail-section">
            <div className="project-detail-row">
              <span className="project-detail-label">Total Time:</span>
              <span className="project-detail-value">{formatDuration(session.duration)}</span>
            </div>

            <div className="project-detail-row">
              <span className="project-detail-label">Start Time:</span>
              <span className="project-detail-value">{formatDateTime(session.start_time)}</span>
            </div>

            <div className="project-detail-row">
              <span className="project-detail-label">End Time:</span>
              <span className="project-detail-value">{formatDateTime(session.end_time)}</span>
            </div>
          </div>

          {tasks.length > 0 && (
            <div className="project-detail-section">
              <h3 className="project-detail-section-title">Tasks Completed</h3>
              <div className="project-tasks-table-container">
                <table className="project-tasks-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Task</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tasks.map((task, index) => (
                      <tr key={index}>
                        <td className="task-number-cell">{index + 1}</td>
                        <td className="task-name-cell">{task}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {session.notes && (
            <div className="project-detail-section">
              <h3 className="project-detail-section-title">Notes</h3>
              <p className="project-notes">{session.notes}</p>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
