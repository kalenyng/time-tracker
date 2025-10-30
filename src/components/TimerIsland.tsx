import { useEffect, useMemo, useRef, useState } from 'react';

type TimerIslandProps = {
  onStop?: (payload: { taskName: string; project?: string; tags: string[]; notes?: string; startTime: Date; endTime: Date; durationMinutes: number; }) => void;
};

export default function TimerIsland({ onStop }: TimerIslandProps) {
  const [taskName, setTaskName] = useState('');
  const [project, setProject] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [notes, setNotes] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number | null>(null);

  function formatElapsed(ms: number) {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const hh = hours.toString().padStart(2, '0');
    const mm = minutes.toString().padStart(2, '0');
    const ss = seconds.toString().padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  const display = useMemo(() => formatElapsed(elapsedMs), [elapsedMs]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const tick = () => {
    const now = performance.now();
    if (lastTickRef.current != null) {
      setElapsedMs((v) => v + (now - lastTickRef.current!));
    }
    lastTickRef.current = now;
    rafRef.current = requestAnimationFrame(tick);
  };

  function handleStart() {
    if (!taskName.trim()) return;
    setIsRunning(true);
    setIsPaused(false);
    setStartTime(new Date());
    lastTickRef.current = performance.now();
    rafRef.current = requestAnimationFrame(tick);
  }

  function handlePause() {
    if (!isRunning) return;
    setIsPaused(true);
    setIsRunning(false);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    lastTickRef.current = null;
  }

  function handleResume() {
    if (isPaused) {
      setIsPaused(false);
      setIsRunning(true);
      lastTickRef.current = performance.now();
      rafRef.current = requestAnimationFrame(tick);
    }
  }

  function handleStop() {
    if (!startTime) return;
    const endTime = new Date();
    const durationMinutes = Math.max(1, Math.round(elapsedMs / 60000));
    const tags = tagsInput.split(',').map((t) => t.trim()).filter(Boolean);

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    lastTickRef.current = null;
    setIsRunning(false);
    setIsPaused(false);

    onStop?.({
      taskName: taskName.trim(),
      project: project.trim() || undefined,
      tags,
      notes: notes.trim() || undefined,
      startTime,
      endTime,
      durationMinutes,
    });

    // Reset
    setElapsedMs(0);
    setStartTime(null);
    setTaskName('');
    setProject('');
    setTagsInput('');
    setNotes('');
  }

  return (
    <div className="card p-6 gap-4 flex flex-col">
      <div className="flex flex-col gap-3">
        <input
          className="form-input"
          placeholder="Task name"
          value={taskName}
          onChange={(e) => setTaskName(e.target.value)}
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input className="form-input" placeholder="Project" value={project} onChange={(e) => setProject(e.target.value)} />
          <input className="form-input" placeholder="Tags (comma separated)" value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} />
          <input className="form-input" placeholder="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
      </div>

      <div className="text-center">
        <div className="text-4xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>{display}</div>
        <div className="text-sm text-[var(--color-muted)] mt-1">{startTime ? startTime.toLocaleTimeString() : 'Ready'}</div>
      </div>

      <div className="flex items-center justify-center gap-2">
        {!isRunning && !isPaused && (
          <button className="btn btn-primary" onClick={handleStart} disabled={!taskName.trim()}>Start</button>
        )}
        {isRunning && (
          <>
            <button className="btn btn-secondary" onClick={handlePause}>Pause</button>
            <button className="btn btn-danger" onClick={handleStop}>Stop</button>
          </>
        )}
        {isPaused && (
          <>
            <button className="btn btn-primary" onClick={handleResume}>Resume</button>
            <button className="btn btn-danger" onClick={handleStop}>Stop</button>
          </>
        )}
      </div>
    </div>
  );
}


