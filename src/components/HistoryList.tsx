import { useEffect, useState } from 'react';
import { getSessions, type Session } from '../lib/sessions';
import ProjectDetailModal from './ProjectDetailModal';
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

export default function HistoryList() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadSessions();
  }, []);

  async function loadSessions() {
    try {
      const data = await getSessions();
      setSessions(data);
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setLoading(false);
    }
  }

  function openProjectModal(session: Session) {
    setSelectedSession(session);
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setSelectedSession(null);
  }

  const totalMinutes = sessions.reduce((sum, s) => sum + (s.duration || 0), 0);
  const totalHours = Math.floor(totalMinutes / 60);
  const totalMins = totalMinutes % 60;

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p className="loading-text">Loading sessions...</p>
      </div>
    );
  }

  return (
    <>
      <div className="applications-table-container">
        {sessions.length === 0 ? (
          <div className="table-empty-state">
            <div className="table-empty-icon">⏱️</div>
            <h3 className="table-empty-title">No sessions yet</h3>
            <p className="table-empty-text">Start tracking your time to see your history here</p>
          </div>
        ) : (
          <>
            {/* Total Time Summary */}
            <div style={{
              padding: 'var(--space-xl)',
              borderBottom: '1px solid var(--color-border)',
              background: 'var(--color-bg-secondary)'
            }}>
              <div>
                <h3 style={{
                  fontSize: 'var(--text-xl)',
                  fontWeight: 600,
                  color: 'var(--color-text)',
                  margin: 0,
                  marginBottom: 'var(--space-xs)'
                }}>
                  Total Time Logged
                </h3>
                <p style={{
                  fontSize: 'var(--text-lg)',
                  color: 'var(--color-accent)',
                  fontWeight: 600,
                  margin: 0
                }}>
                  {totalHours} hrs {totalMins} min
                </p>
              </div>
            </div>

            {/* Sessions Table */}
            <div className="table-wrapper">
              <table className="applications-table">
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
                          className="btn btn-sm btn-secondary view-details-btn"
                          onClick={() => openProjectModal(session)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <ProjectDetailModal
        session={selectedSession}
        isOpen={isModalOpen}
        onClose={closeModal}
      />
    </>
  );
}
