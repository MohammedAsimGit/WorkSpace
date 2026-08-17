export function ProjectProgress({ completed, total, color }: { completed: number; total: number; color: string }) {
  if (!total) return <div className="card-progress empty-progress"><span>Progress</span><b>No tasks yet</b></div>;
  const progress = Math.round((completed / total) * 100);
  return <div className="card-progress"><div><span>Progress</span><b>{progress}%</b></div><div className="card-progress-track"><i style={{ width: `${progress}%`, background: color }} /></div></div>;
}
