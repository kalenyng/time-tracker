import { useEffect, useState } from 'react';
import { getSessions, deleteSession, type Session } from '../lib/sessions';
import '../styles/table.css';

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${mins}m`;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

export default function TaskList() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSessions();
  }, []);

  async function loadSessions() {
    try {
      const data = await getSessions({ limit: 10 });
      setSessions(data);
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!id) return;
    if (!confirm('Are you sure you want to delete this session?')) return;
    
    try {
      await deleteSession(id);
      await loadSessions();
    } catch (error) {
      console.error('Error deleting session:', error);
      alert('Failed to delete session');
    }
  }

  if (loading) {
    return (
      <section className="section" style={{ paddingTop: 'var(--space-xl)' }}>
        <div className="section-header">
          <h2 className="section-title">Recent Sessions</h2>
        </div>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading sessions...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="section" style={{ paddingTop: 'var(--space-xl)' }}>
      <div className="section-header">
        <h2 className="section-title">Recent Sessions</h2>
        {sessions.length > 0 && (
          <span className="section-badge">{sessions.length}</span>
        )}
      </div>

      {sessions.length === 0 ? (
        <div className="applications-table-container">
          <div className="table-empty-state">
            <div className="table-empty-icon">⏱️</div>
            <h3 className="table-empty-title">No sessions yet</h3>
            <p className="table-empty-text">Start a timer to track your work!</p>
          </div>
        </div>
      ) : (
        <div className="applications-table-container">
          <div className="table-wrapper">
            <table className="session-table dashboard-table applications-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Date Worked</th>
                  <th>Time Spent</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((session) => (
                  <tr key={session.id}>
                    <td>
                      <span className="table-cell-company">{session.project || 'Uncategorized'}</span>
                    </td>
                    <td>
                      <span className="table-cell-date">{formatDate(session.start_time)}</span>
                    </td>
                    <td>
                      <strong>{formatDuration(session.duration)}</strong>
                    </td>
                    <td>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleDelete(session.id!)}
                        aria-label="Delete session"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
