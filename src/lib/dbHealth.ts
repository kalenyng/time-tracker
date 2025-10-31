import { supabase } from './supabaseClient';

export type DbStatus = 'checking' | 'connected' | 'disconnected';

/**
 * Check if Supabase database connection is healthy
 */
export async function checkDbConnection(): Promise<boolean> {
  try {
    // Simple health check: try to query the sessions table
    const { error } = await supabase
      .from('sessions')
      .select('id')
      .limit(1);
    
    // If we get an error, check if it's a connection error or just no data
    if (error) {
      // Table doesn't exist or connection issue
      if (error.code === 'PGRST116' || error.message.includes('relation') || error.message.includes('does not exist')) {
        return false; // Table not created yet
      }
      // Other errors might be auth-related, but connection works
      return true; // Connection works, might just need setup
    }
    
    return true;
  } catch (err) {
    console.error('DB connection check failed:', err);
    return false;
  }
}
