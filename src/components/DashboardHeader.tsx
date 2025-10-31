import { useState, useEffect } from 'react';

export default function DashboardHeader() {
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    // Update date at midnight
    const now = new Date();
    const msUntilMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime();
    const timeoutId = setTimeout(() => {
      setCurrentDate(new Date());
      // Then update every 24 hours
      const intervalId = setInterval(() => {
        setCurrentDate(new Date());
      }, 24 * 60 * 60 * 1000);
      return () => clearInterval(intervalId);
    }, msUntilMidnight);
    return () => clearTimeout(timeoutId);
  }, []);

  // Get greeting based on time
  const hour = currentDate.getHours();
  let greeting = 'Good morning';
  let message = 'Let\'s track your focused work today';
  if (hour >= 12 && hour < 18) {
    greeting = 'Good afternoon';
    message = 'Keep up the momentum';
  }
  if (hour >= 18) {
    greeting = 'Good evening';
    message = 'Great work today';
  }

  const dateString = currentDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  });

  return (
    <div className="dashboard-header">
      <div>
        <h1 className="dashboard-title">{greeting}</h1>
        <p className="dashboard-subtitle">{message}</p>
      </div>
      <div className="dashboard-date">
        {dateString}
      </div>
    </div>
  );
}

