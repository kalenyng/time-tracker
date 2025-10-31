import { useEffect, useState } from 'react';
import { getSessionsThisWeek, type Session } from '../lib/sessions';
import DashboardHeader from './DashboardHeader';
import ProjectDetailModal from './ProjectDetailModal';
import '../styles/dashboard.css';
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

export default function Dashboard() {
  const [weekSessions, setWeekSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadSessions();
  }, []);

  async function loadSessions() {
    try {
      const data = await getSessionsThisWeek();
      setWeekSessions(data);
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

  const weekTotalMinutes = weekSessions.reduce((sum, s) => sum + (s.duration || 0), 0);
  const weekHours = Math.floor(weekTotalMinutes / 60);
  const weekMinutes = weekTotalMinutes % 60;

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="dashboard">
        <DashboardHeader />

        <div className="stats-grid">
          <div className="stat-card stat-card-primary">
            <div className="stat-card-header">
              <h3 className="stat-card-title">Total Hours This Week</h3>
            </div>
            <div className="progress-display">
              <div className="progress-number">{weekHours}</div>
              <div className="progress-divider">:</div>
              <div className="progress-goal">{weekMinutes.toString().padStart(2, '0')}</div>
            </div>
            <div style={{ textAlign: 'center', color: 'var(--color-muted)', fontSize: 'var(--text-sm)' }}>
              hours : minutes
            </div>
          </div>

          <div className="quick-stats">
            <div className="quick-stat-card">
              <div className="quick-stat-icon success">
                <svg width="24" height="24" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                  <circle cx="10" cy="10" r="7" strokeWidth="2"/>
                  <path d="M10 6v4l3 2" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </div>
              <div className="quick-stat-content">
                <div className="quick-stat-value">{weekSessions.length}</div>
                <div className="quick-stat-label">Sessions</div>
              </div>
            </div>
            
            <div className="quick-stat-card">
              <div className="quick-stat-icon primary">
                <svg width="24" height="24" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                  <path d="M3 3v7h7V3M13 3v4h4V3M3 13v4h4v-4M13 13v7h4v-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="quick-stat-content">
                <div className="quick-stat-value">{new Set(weekSessions.map(s => s.project)).size}</div>
                <div className="quick-stat-label">Projects</div>
              </div>
            </div>
          </div>
        </div>

        <div className="section">
          <div className="section-header">
            <h2 className="section-title">This Week's Sessions</h2>
            <a href="/history" className="btn btn-sm btn-secondary">
              View Full History →
            </a>
          </div>
          {weekSessions.length === 0 ? (
            <div className="stat-card">
              <div style={{ padding: 'var(--space-xl)', textAlign: 'center', color: 'var(--color-muted)' }}>
                No sessions this week. Start tracking time to see your work here!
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
                    {weekSessions.map((session) => (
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
            </div>
          )}
        </div>
      </div>

      <ProjectDetailModal
        session={selectedSession}
        isOpen={isModalOpen}
        onClose={closeModal}
      />
    </>
  );
}
