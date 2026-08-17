"use client";

import { useRouter } from "next/navigation";
import { Bug, CheckSquare, ExternalLink } from "lucide-react";
import { ProjectCardMenu } from "./project-card-menu";
import { ProjectProgress } from "./project-progress";
import { ProjectStatusBadge } from "./project-status-badge";

export type ProjectCardData = { id:string; name:string; description:string; status:string; priority:string; color:string; updated:string; completedTasks:number; totalTasks:number; openIssues:number; technologies:string[] };

export function ProjectCard({ project, onEdit, onDelete, onDuplicate, onArchive }: { project:ProjectCardData; onEdit:()=>void; onDelete:()=>void; onDuplicate:()=>void; onArchive:()=>void }) {
  const router = useRouter();
  const open = () => router.push(`/projects/${project.id}`);
  const keyDown = (event: React.KeyboardEvent<HTMLElement>) => { if (event.target !== event.currentTarget) return; if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(); } };
  return <article className="premium-project-card" tabIndex={0} role="link" aria-label={`Open ${project.name}`} onClick={open} onKeyDown={keyDown} style={{ "--project-accent": project.color } as React.CSSProperties}>
    <header><span className="project-card-avatar">{project.name.slice(0,2)}</span><div><h2>{project.name}</h2><p>{project.description}</p></div><ProjectCardMenu onOpen={open} onEdit={onEdit} onDuplicate={onDuplicate} onArchive={onArchive} onDelete={onDelete}/></header>
    <div className="card-meta"><ProjectStatusBadge status={project.status}/><span className={`priority priority-${project.priority.toLowerCase()}`}>{project.priority} priority</span></div>
    <ProjectProgress completed={project.completedTasks} total={project.totalTasks} color={project.color}/>
    <footer><span><CheckSquare size={14}/>{project.completedTasks}/{project.totalTasks} tasks</span><span><Bug size={14}/>{project.openIssues} issues</span><small>Updated {project.updated}</small></footer>
    <div className="project-tech">{project.technologies.slice(0,3).map(technology => <span key={technology}>{technology}</span>)}{project.technologies.length > 3 && <span>+{project.technologies.length - 3}</span>}<ExternalLink size={14}/></div>
  </article>;
}
