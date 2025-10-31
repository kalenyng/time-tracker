import { useEffect, useState } from 'react';
import { checkDbConnection, type DbStatus } from '../lib/dbHealth';

export default function DbStatus() {
  const [status, setStatus] = useState<DbStatus>('checking');

  useEffect(() => {
    checkDbConnection().then((connected) => {
      setStatus(connected ? 'connected' : 'disconnected');
    });

    // Re-check every 30 seconds
    const interval = setInterval(() => {
      setStatus('checking');
      checkDbConnection().then((connected) => {
        setStatus(connected ? 'connected' : 'disconnected');
      });
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-2 text-xs">
      <div
        className={`w-2 h-2 rounded-full ${
          status === 'connected'
            ? 'bg-[var(--color-success)]'
            : status === 'checking'
            ? 'bg-[var(--color-warning)] animate-pulse'
            : 'bg-[var(--color-danger)]'
        }`}
        title={
          status === 'disconnected'
            ? 'Disconnected'
            : status === 'checking'
            ? 'Checking...'
            : 'Connected'
        }
      />
      <span className="text-[var(--color-muted)]">
        {status === 'connected'
          ? 'DB Connected'
          : status === 'checking'
          ? 'Checking...'
          : 'DB Disconnected'}
      </span>
    </div>
  );
}
