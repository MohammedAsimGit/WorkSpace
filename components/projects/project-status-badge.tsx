export function ProjectStatusBadge({ status }: { status: string }) {
  const state = status.toLowerCase().replaceAll(" ", "-");
  return <span className={`project-status project-status-${state}`}><i />{status}</span>;
}
