import { supabase } from './supabaseClient';

/**
 * Session interface for the public API
 */
export interface Session {
  id?: string;
  project: string;
  tasks: string[] | string;
  start_time: string;
  end_time: string;
  duration: number;
  notes?: string;
}

/**
 * Internal database row type
 */
type SessionRow = {
  id: string;
  user_id?: string | null;
  task_name: string;
  project?: string | null;
  tags?: string[] | null;
  notes?: string | null;
  start_time: string;
  end_time: string;
  duration: number;
};

/**
 * Session statistics
 */
export interface SessionStats {
  totalSessions: number;
  totalMinutes: number;
  totalHours: number;
  mostActiveProject: {
    name: string;
    minutes: number;
  } | null;
  projectsCount: number;
}

/**
 * Options for getting sessions
 */
export interface GetSessionsOptions {
  limit?: number;
  order?: 'asc' | 'desc';
}

/**
 * Get the current authenticated user
 */
async function getCurrentUser() {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) throw new Error(`Authentication error: ${error.message}`);
  if (!user) throw new Error('Not authenticated');
  return user;
}

/**
 * Map Session to SessionRow for database storage
 */
function sessionToRow(session: Session, userId: string): Omit<SessionRow, 'id'> {
  // Normalize tasks to array
  const tasksArray = Array.isArray(session.tasks)
    ? session.tasks
    : typeof session.tasks === 'string'
      ? session.tasks.split(',').map(t => t.trim()).filter(Boolean)
      : [];

  const task_name = tasksArray.length > 0 
    ? tasksArray[0] 
    : `Session for ${session.project}`;
  
  // If notes are provided, use them. Otherwise, create a notes string from additional tasks.
  let notes: string | null = null;
  if (session.notes) {
    notes = session.notes;
  } else if (tasksArray.length > 1) {
    notes = `Tasks: ${tasksArray.slice(1).join(', ')}`;
  }

  return {
    user_id: userId,
    task_name,
    project: session.project,
    tags: tasksArray.length > 0 ? tasksArray : null,
    notes,
    start_time: session.start_time,
    end_time: session.end_time,
    duration: session.duration,
  };
}

/**
 * Map SessionRow to Session for API consumption
 */
function rowToSession(row: SessionRow): Session {
  return {
    id: row.id,
    project: row.project || 'Uncategorized',
    tasks: row.tags || [],
    start_time: row.start_time,
    end_time: row.end_time,
    duration: row.duration,
    notes: row.notes || undefined,
  };
}

/**
 * Save a session to the database
 */
export async function saveSession(session: Session): Promise<Session> {
  try {
    const user = await getCurrentUser();
    const row = sessionToRow(session, user.id);
    
    const { data, error } = await supabase
      .from('sessions')
      .insert(row)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to save session: ${error.message}`);
    }

    return rowToSession(data as SessionRow);
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to save session: Unknown error');
  }
}

/**
 * Get sessions from the database
 */
export async function getSessions(options?: GetSessionsOptions): Promise<Session[]> {
  try {
    const user = await getCurrentUser();
    const { limit, order = 'desc' } = options || {};
    
    let query = supabase
      .from('sessions')
      .select('*')
      .eq('user_id', user.id)
      .order('start_time', { ascending: order === 'asc' });

    if (limit) {
      query = query.limit(limit);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Failed to fetch sessions: ${error.message}`);
    }

    return (data || []).map(rowToSession);
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to fetch sessions: Unknown error');
  }
}

/**
 * Get sessions from a specific date range
 */
export async function getSessionsByDateRange(from: Date, to: Date): Promise<Session[]> {
  try {
    const user = await getCurrentUser();
    
    const { data, error } = await supabase
      .from('sessions')
      .select('*')
      .eq('user_id', user.id)
      .gte('start_time', from.toISOString())
      .lte('start_time', to.toISOString())
      .order('start_time', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch sessions: ${error.message}`);
    }

    return (data || []).map(rowToSession);
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to fetch sessions: Unknown error');
  }
}

/**
 * Get sessions from the past N days
 */
export async function getSessionsFromPastDays(days: number): Promise<Session[]> {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - days);
  from.setHours(0, 0, 0, 0);
  to.setHours(23, 59, 59, 999);
  
  return getSessionsByDateRange(from, to);
}

/**
 * Get sessions from this week (Monday to Sunday)
 */
export async function getSessionsThisWeek(): Promise<Session[]> {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
  const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Convert Sunday (0) to 6
  
  const monday = new Date(now);
  monday.setDate(now.getDate() - daysFromMonday);
  monday.setHours(0, 0, 0, 0);
  
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  
  return getSessionsByDateRange(monday, sunday);
}

/**
 * Get session statistics
 */
export async function getSessionStats(): Promise<SessionStats> {
  try {
    const user = await getCurrentUser();
    
    const { data, error } = await supabase
      .from('sessions')
      .select('project, duration')
      .eq('user_id', user.id);

    if (error) {
      throw new Error(`Failed to fetch session stats: ${error.message}`);
    }

    const sessions = data || [];
    
    if (sessions.length === 0) {
      return {
        totalSessions: 0,
        totalMinutes: 0,
        totalHours: 0,
        mostActiveProject: null,
        projectsCount: 0,
      };
    }

    // Calculate totals
    const totalMinutes = sessions.reduce((sum, s) => sum + (s.duration || 0), 0);
    const totalHours = Math.floor(totalMinutes / 60);

    // Calculate time by project
    const projectTime: Record<string, number> = {};
    const projectSet = new Set<string>();

    sessions.forEach((session) => {
      const project = session.project || 'Uncategorized';
      projectSet.add(project);
      projectTime[project] = (projectTime[project] || 0) + (session.duration || 0);
    });

    // Find most active project
    let mostActiveProject: { name: string; minutes: number } | null = null;
    for (const [project, minutes] of Object.entries(projectTime)) {
      if (!mostActiveProject || minutes > mostActiveProject.minutes) {
        mostActiveProject = { name: project, minutes };
      }
    }

    return {
      totalSessions: sessions.length,
      totalMinutes,
      totalHours,
      mostActiveProject,
      projectsCount: projectSet.size,
    };
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to fetch session stats: Unknown error');
  }
}

/**
 * Get unique project names (for autocomplete/suggestions)
 */
export async function getUniqueProjects(): Promise<string[]> {
  try {
    const user = await getCurrentUser();
    
    const { data, error } = await supabase
      .from('sessions')
      .select('project')
      .eq('user_id', user.id)
      .not('project', 'is', null);

    if (error) {
      throw new Error(`Failed to fetch projects: ${error.message}`);
    }

    const uniqueProjects = new Set<string>();
    (data || []).forEach((row) => {
      if (row.project && typeof row.project === 'string') {
        uniqueProjects.add(row.project.trim());
      }
    });

    return Array.from(uniqueProjects).sort();
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to fetch projects: Unknown error');
  }
}

/**
 * Delete a session by ID
 */
export async function deleteSession(id: string): Promise<void> {
  try {
    const user = await getCurrentUser();
    
    const { error } = await supabase
      .from('sessions')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) {
      throw new Error(`Failed to delete session: ${error.message}`);
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to delete session: Unknown error');
  }
}

// ============================================
// Backwards Compatibility Exports
// ============================================

/**
 * @deprecated Use getSessions() instead
 * Backwards compatibility alias for listSessions
 */
export async function listSessions(opts?: { limit?: number; from?: string; to?: string }): Promise<Session[]> {
  const options: GetSessionsOptions = {
    limit: opts?.limit,
    order: 'desc', // Default was descending
  };
  
  let sessions = await getSessions(options);
  
  // Apply date filters if provided
  if (opts?.from || opts?.to) {
    sessions = sessions.filter((session) => {
      const startTime = new Date(session.start_time);
      if (opts.from && startTime < new Date(opts.from)) return false;
      if (opts.to && startTime > new Date(opts.to)) return false;
      return true;
    });
  }
  
  return sessions;
}

/**
 * @deprecated Use Session interface instead
 * Backwards compatibility type export for components still using SessionRow
 */
export type { SessionRow };
