import { supabase } from './supabaseClient';

export type SessionRow = {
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

export async function saveSession(payload: Omit<SessionRow, 'id'>) {
  const { error } = await supabase.from('sessions').insert(payload as any);
  if (error) throw error;
}

export async function listSessions(opts?: { limit?: number; from?: string; to?: string }) {
  let q = supabase.from('sessions').select('*').order('start_time', { ascending: false });
  if (opts?.from) q = q.gte('start_time', opts.from);
  if (opts?.to) q = q.lte('start_time', opts.to);
  if (opts?.limit) q = q.limit(opts.limit);
  const { data, error } = await q;
  if (error) throw error;
  return (data || []) as SessionRow[];
}

export async function deleteSession(id: string) {
  const { error } = await supabase.from('sessions').delete().eq('id', id);
  if (error) throw error;
}


