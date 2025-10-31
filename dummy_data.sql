-- ============================================
-- DUMMY DATA FOR TIME TRACKER SESSIONS TABLE
-- ============================================
-- 
-- Instructions:
-- 1. Run this SQL in your Supabase SQL editor
-- 2. Adjust dates/times as needed for your use case
-- 3. User ID: 06331a5b-62e9-4b05-9e74-8509c86aca2c
--
-- ============================================

-- Insert dummy sessions
INSERT INTO sessions (
  id,
  user_id,
  task_name,
  project,
  tags,
  notes,
  start_time,
  end_time,
  duration
) VALUES
-- This Week's Sessions (Recent)
(
  gen_random_uuid(),
  '06331a5b-62e9-4b05-9e74-8509c86aca2c',
  'Wireframe layout',
  'Dashboard Redesign',
  ARRAY['Wireframe layout', 'Design mockups', 'User research'],
  'Completed initial wireframes for main dashboard. Need review before implementation.',
  NOW() - INTERVAL '2 days' + INTERVAL '9 hours',
  NOW() - INTERVAL '2 days' + INTERVAL '11 hours 30 minutes',
  150
),
(
  gen_random_uuid(),
  '06331a5b-62e9-4b05-9e74-8509c86aca2c',
  'Fixed login bug',
  'Authentication System',
  ARRAY['Fixed login bug', 'Password reset flow', 'Session management'],
  'Resolved issue with login redirect after password reset.',
  NOW() - INTERVAL '1 day' + INTERVAL '14 hours',
  NOW() - INTERVAL '1 day' + INTERVAL '16 hours 45 minutes',
  165
),
(
  gen_random_uuid(),
  '06331a5b-62e9-4b05-9e74-8509c86aca2c',
  'API integration',
  'Dashboard Redesign',
  ARRAY['API integration', 'Data fetching', 'Error handling'],
  'Integrated new dashboard API endpoints and added error handling.',
  NOW() - INTERVAL '5 days' + INTERVAL '10 hours',
  NOW() - INTERVAL '5 days' + INTERVAL '12 hours 15 minutes',
  135
),
(
  gen_random_uuid(),
  '06331a5b-62e9-4b05-9e74-8509c86aca2c',
  'Responsive design',
  'Mobile App',
  ARRAY['Responsive design', 'Breakpoints', 'Touch interactions'],
  'Implemented responsive layouts for tablet and mobile views.',
  NOW() - INTERVAL '3 days' + INTERVAL '13 hours',
  NOW() - INTERVAL '3 days' + INTERVAL '15 hours 20 minutes',
  140
),
(
  gen_random_uuid(),
  '06331a5b-62e9-4b05-9e74-8509c86aca2c',
  'Database optimization',
  'Performance Improvements',
  ARRAY['Database optimization', 'Query performance', 'Indexing'],
  'Optimized slow queries and added necessary indexes.',
  NOW() - INTERVAL '6 days' + INTERVAL '9 hours 30 minutes',
  NOW() - INTERVAL '6 days' + INTERVAL '11 hours',
  90
),
(
  gen_random_uuid(),
  '06331a5b-62e9-4b05-9e74-8509c86aca2c',
  'Code review',
  'Dashboard Redesign',
  ARRAY['Code review', 'Refactoring', 'Documentation'],
  NULL,
  NOW() - INTERVAL '4 days' + INTERVAL '15 hours',
  NOW() - INTERVAL '4 days' + INTERVAL '16 hours 30 minutes',
  90
),

-- Last Week's Sessions
(
  gen_random_uuid(),
  '06331a5b-62e9-4b05-9e74-8509c86aca2c',
  'User testing',
  'Mobile App',
  ARRAY['User testing', 'Feedback collection', 'Usability analysis'],
  'Conducted user testing sessions with 5 participants.',
  NOW() - INTERVAL '8 days' + INTERVAL '10 hours',
  NOW() - INTERVAL '8 days' + INTERVAL '13 hours',
  180
),
(
  gen_random_uuid(),
  '06331a5b-62e9-4b05-9e74-8509c86aca2c',
  'Bug fixes',
  'Authentication System',
  ARRAY['Bug fixes', 'Edge cases', 'Error handling'],
  'Fixed several edge cases in authentication flow.',
  NOW() - INTERVAL '10 days' + INTERVAL '14 hours',
  NOW() - INTERVAL '10 days' + INTERVAL '15 hours 45 minutes',
  105
),
(
  gen_random_uuid(),
  '06331a5b-62e9-4b05-9e74-8509c86aca2c',
  'Feature implementation',
  'Analytics Dashboard',
  ARRAY['Feature implementation', 'Charts', 'Data visualization'],
  'Implemented new analytics charts and data visualization features.',
  NOW() - INTERVAL '12 days' + INTERVAL '9 hours',
  NOW() - INTERVAL '12 days' + INTERVAL '12 hours',
  180
),
(
  gen_random_uuid(),
  '06331a5b-62e9-4b05-9e74-8509c86aca2c',
  'Documentation',
  'Performance Improvements',
  ARRAY['Documentation', 'API docs', 'Code comments'],
  'Updated API documentation and added code comments.',
  NOW() - INTERVAL '14 days' + INTERVAL '11 hours',
  NOW() - INTERVAL '14 days' + INTERVAL '12 hours 30 minutes',
  90
),

-- Older Sessions (2-3 weeks ago)
(
  gen_random_uuid(),
  '06331a5b-62e9-4b05-9e74-8509c86aca2c',
  'Project planning',
  'Dashboard Redesign',
  ARRAY['Project planning', 'Requirements', 'Timeline'],
  'Kickoff meeting and initial project planning.',
  NOW() - INTERVAL '16 days' + INTERVAL '9 hours',
  NOW() - INTERVAL '16 days' + INTERVAL '11 hours',
  120
),
(
  gen_random_uuid(),
  '06331a5b-62e9-4b05-9e74-8509c86aca2c',
  'Setup development environment',
  'Mobile App',
  ARRAY['Setup development environment', 'Configuration', 'Dependencies'],
  NULL,
  NOW() - INTERVAL '18 days' + INTERVAL '13 hours',
  NOW() - INTERVAL '18 days' + INTERVAL '14 hours 15 minutes',
  75
),
(
  gen_random_uuid(),
  '06331a5b-62e9-4b05-9e74-8509c86aca2c',
  'Security audit',
  'Authentication System',
  ARRAY['Security audit', 'Vulnerability scan', 'Penetration testing'],
  'Completed security audit and addressed identified vulnerabilities.',
  NOW() - INTERVAL '20 days' + INTERVAL '10 hours',
  NOW() - INTERVAL '20 days' + INTERVAL '13 hours 30 minutes',
  210
),

-- Sessions with comma-separated task strings (for testing)
(
  gen_random_uuid(),
  '06331a5b-62e9-4b05-9e74-8509c86aca2c',
  'Task one',
  'Testing Project',
  ARRAY['Task one', 'Task two', 'Task three'], -- This will be split in the UI
  'Testing comma-separated tasks display.',
  NOW() - INTERVAL '7 days' + INTERVAL '14 hours',
  NOW() - INTERVAL '7 days' + INTERVAL '15 hours 30 minutes',
  90
),
(
  gen_random_uuid(),
  '06331a5b-62e9-4b05-9e74-8509c86aca2c',
  'Frontend work',
  'Full Stack App',
  ARRAY['Frontend work', 'React components', 'State management', 'Styling'],
  'Working on React components and state management.',
  NOW() - INTERVAL '9 days' + INTERVAL '9 hours',
  NOW() - INTERVAL '9 days' + INTERVAL '12 hours',
  180
);

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check inserted sessions
-- SELECT COUNT(*) FROM sessions WHERE user_id = '06331a5b-62e9-4b05-9e74-8509c86aca2c';

-- View all sessions for this week
-- SELECT * FROM sessions 
-- WHERE user_id = '06331a5b-62e9-4b05-9e74-8509c86aca2c'
--   AND start_time >= date_trunc('week', CURRENT_DATE)
-- ORDER BY start_time DESC;

-- View sessions by project
-- SELECT project, COUNT(*) as session_count, SUM(duration) as total_minutes
-- FROM sessions
-- WHERE user_id = '06331a5b-62e9-4b05-9e74-8509c86aca2c'
-- GROUP BY project
-- ORDER BY total_minutes DESC;

