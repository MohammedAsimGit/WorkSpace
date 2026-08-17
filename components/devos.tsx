"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowUpRight, Bell, BookOpen, Boxes, Bug, Check, ChevronDown,
  Command, Database, FolderKanban, Gauge, Github, Lightbulb, ListTodo,
  Menu, MoreHorizontal, Plus, Search, Settings, Sparkles, X
} from "lucide-react";
import { ProjectCard } from "./projects/project-card";

type Project = { id: string; name: string; description: string; status: string; priority: "Low" | "Medium" | "High" | "Critical"; color: string; updated: string; createdAt: string };
type Task = { id: string; title: string; projectId: string; status: "Backlog" | "Todo" | "In Progress" | "Review" | "Done"; priority: "Low" | "Medium" | "High"; due: string; focus?: boolean };
type Idea = { id: string; title: string; category: string; status: string; createdAt: string };
type Note = { id: string; title: string; category: string; updated: string };
type Issue = { id: string; title: string; projectId: string; severity: "Low" | "Medium" | "High" | "Critical"; status: "Open" | "Investigating" | "In Progress" | "Fixed" | "Closed"; createdAt: string };
type ItemType = "Project" | "Task" | "Idea" | "Note" | "Issue";
type Workspace = { projects: Project[]; tasks: Task[]; ideas: Idea[]; notes: Note[]; issues: Issue[] };

const seedWorkspace: Workspace = {
  projects: [
    { id: "our-story", name: "Our Story", description: "Private relationship memory application", status: "In development", priority: "High", color: "#8b5cf6", updated: "2h ago", createdAt: "2026-08-02" },
    { id: "secondbrain", name: "SecondBrain", description: "A focused personal knowledge system", status: "In development", priority: "Medium", color: "#22d3ee", updated: "Yesterday", createdAt: "2026-08-06" },
    { id: "clipsta", name: "Clipsta", description: "Save, organize & rediscover visual ideas", status: "Testing", priority: "High", color: "#ec4899", updated: "3d ago", createdAt: "2026-07-27" },
    { id: "scoremate", name: "VTU ScoreMate", description: "A faster way to understand academic scores", status: "Planning", priority: "Medium", color: "#f59e0b", updated: "6d ago", createdAt: "2026-08-09" }
  ],
  tasks: [
    { id: "t1", title: "Polish empty state interactions", projectId: "our-story", status: "Done", priority: "Medium", due: "Today", focus: true },
    { id: "t2", title: "Fix PDF export rendering", projectId: "our-story", status: "In Progress", priority: "High", due: "Today", focus: true },
    { id: "t3", title: "Implement password confirmation", projectId: "our-story", status: "Review", priority: "High", due: "Tomorrow" },
    { id: "t4", title: "Design the capture flow", projectId: "secondbrain", status: "Todo", priority: "Medium", due: "Wed", focus: true },
    { id: "t5", title: "Review SecondBrain architecture", projectId: "secondbrain", status: "Done", priority: "High", due: "Today", focus: true },
    { id: "t6", title: "Test sharing permissions", projectId: "clipsta", status: "In Progress", priority: "High", due: "Fri" },
    { id: "t7", title: "Mobile navigation QA", projectId: "clipsta", status: "Done", priority: "Low", due: "Mon" },
    { id: "t8", title: "Map the grading workflow", projectId: "scoremate", status: "Backlog", priority: "Medium", due: "Next week" }
  ],
  ideas: [{ id: "i1", title: "Developer CLI snippets vault", category: "Tooling", status: "Exploring", createdAt: "Today" }, { id: "i2", title: "Visual deployment timeline", category: "Productivity", status: "Planned", createdAt: "Yesterday" }],
  notes: [{ id: "n1", title: "Optimistic updates in React", category: "React", updated: "Today" }, { id: "n2", title: "PostgreSQL indexing patterns", category: "Database", updated: "Yesterday" }],
  issues: [{ id: "b1", title: "Mobile navigation overflow", projectId: "clipsta", severity: "High", status: "Open", createdAt: "Today" }, { id: "b2", title: "PDF export loses image quality", projectId: "our-story", severity: "Medium", status: "Investigating", createdAt: "Yesterday" }, { id: "b3", title: "Empty preview route", projectId: "secondbrain", severity: "Low", status: "Fixed", createdAt: "3d ago" }]
};

const nav = [
  ["Workspace", [[Gauge, "Dashboard"], [FolderKanban, "Projects"], [ListTodo, "Tasks"], [Lightbulb, "Ideas"], [BookOpen, "Notes"], [Bug, "Bugs"]]],
  ["Development", [[Github, "GitHub"], [Activity, "Deployments"], [Database, "Databases"]]],
  ["Learning", [[Boxes, "Roadmap"], [Sparkles, "Technologies"]]]
] as const;

const activity = [
  ["Task completed", "Polished empty state interactions", "Our Story", "18m"],
  ["Deployment ready", "SecondBrain preview v0.8.0", "Vercel", "2h"],
  ["Note added", "Optimistic updates in React", "Knowledge base", "Yesterday"],
  ["Issue resolved", "Mobile navigation overflow", "Clipsta", "Yesterday"]
];

function Initials({ name, color }: Pick<Project, "name" | "color">) {
  return <span className="project-icon" style={{ background: `${color}24`, color }} aria-hidden="true">{name.slice(0, 2)}</span>;
}

export function DevOS() {
  const [active, setActive] = useState("Dashboard");
  const [menu, setMenu] = useState(false);
  const [palette, setPalette] = useState(false);
  const [create, setCreate] = useState<ItemType | null>(null);
  const [editing, setEditing] = useState<{ type: ItemType; id: string } | null>(null);
  const [removing, setRemoving] = useState<{ type: ItemType; id: string; title: string } | null>(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState("Good afternoon");
  const [workspace, setWorkspace] = useState<Workspace>(seedWorkspace);

  useEffect(() => {
    const hour = new Date().getHours();
    setNow(hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening");
    try {
      const saved = window.localStorage.getItem("asim-devos:v1");
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<Workspace>;
        setWorkspace({
          projects: Array.isArray(parsed.projects) ? parsed.projects : seedWorkspace.projects,
          tasks: Array.isArray(parsed.tasks) ? parsed.tasks : seedWorkspace.tasks,
          ideas: Array.isArray(parsed.ideas) ? parsed.ideas : seedWorkspace.ideas,
          notes: Array.isArray(parsed.notes) ? parsed.notes : seedWorkspace.notes,
          issues: Array.isArray(parsed.issues) ? parsed.issues : seedWorkspace.issues
        });
      }
    } catch { /* seed data is a safe fallback */ }
    const timer = window.setTimeout(() => setLoading(false), 650);
    const key = (event: KeyboardEvent) => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setPalette(true); } };
    window.addEventListener("keydown", key); return () => { window.clearTimeout(timer); window.removeEventListener("keydown", key); };
  }, []);

  useEffect(() => { if (!loading) window.localStorage.setItem("asim-devos:v1", JSON.stringify(workspace)); }, [workspace, loading]);

  const progress = (projectId: string) => { const tasks = workspace.tasks.filter(t => t.projectId === projectId); return tasks.length ? Math.round(tasks.filter(t => t.status === "Done").length / tasks.length * 100) : 0; };
  const nextTask = (projectId: string) => workspace.tasks.find(t => t.projectId === projectId && t.status !== "Done")?.title ?? "All tasks complete";
  const activeProjects = workspace.projects.filter(p => !["Completed", "Archived"].includes(p.status));
  const toggleTask = (id: string) => setWorkspace(data => ({ ...data, tasks: data.tasks.map(t => t.id === id ? { ...t, status: t.status === "Done" ? "Todo" : "Done" } : t) }));
  const createItem = (type: ItemType, values: Record<string,string>) => {
    const id = `${type.toLowerCase()}-${Date.now()}`;
    setWorkspace(data => {
      if (type === "Project") return { ...data, projects: [{ id, name: values.title, description: values.description || "A new personal project", status: "Planning", priority: "Medium", color: "#60a5fa", updated: "Just now", createdAt: new Date().toISOString() }, ...data.projects] };
      if (type === "Task") return { ...data, tasks: [{ id, title: values.title, projectId: values.projectId || data.projects[0]?.id || "", status: "Todo", priority: "Medium", due: "No deadline" }, ...data.tasks] };
      if (type === "Idea") return { ...data, ideas: [{ id, title: values.title, category: values.category || "General", status: "Idea", createdAt: "Just now" }, ...data.ideas] };
      if (type === "Issue") return { ...data, issues: [{ id, title: values.title, projectId: values.projectId || data.projects[0]?.id || "", severity: "Medium", status: "Open", createdAt: "Just now" }, ...data.issues] };
      return { ...data, notes: [{ id, title: values.title, category: values.category || "General", updated: "Just now" }, ...data.notes] };
    }); setCreate(null); setPalette(false);
  };
  const updateItem = (type: ItemType, id: string, values: Record<string,string>) => { setWorkspace(data => {
    if (type === "Project") return { ...data, projects: data.projects.map(p => p.id === id ? { ...p, name: values.title, description: values.description || p.description, updated: "Just now" } : p) };
    if (type === "Task") return { ...data, tasks: data.tasks.map(t => t.id === id ? { ...t, title: values.title, projectId: values.projectId || t.projectId, due: values.due || t.due } : t) };
    if (type === "Idea") return { ...data, ideas: data.ideas.map(i => i.id === id ? { ...i, title: values.title, category: values.category || i.category } : i) };
    if (type === "Issue") return { ...data, issues: data.issues.map(i => i.id === id ? { ...i, title: values.title, projectId: values.projectId || i.projectId } : i) };
    return { ...data, notes: data.notes.map(n => n.id === id ? { ...n, title: values.title, category: values.category || n.category, updated: "Just now" } : n) };
  }); setEditing(null); };
  const deleteItem = (type: ItemType, id: string) => { setWorkspace(data => {
    if (type === "Project") return { ...data, projects: data.projects.filter(p => p.id !== id), tasks: data.tasks.filter(t => t.projectId !== id), issues: data.issues.filter(i => i.projectId !== id) };
    if (type === "Task") return { ...data, tasks: data.tasks.filter(t => t.id !== id) };
    if (type === "Idea") return { ...data, ideas: data.ideas.filter(i => i.id !== id) };
    if (type === "Issue") return { ...data, issues: data.issues.filter(i => i.id !== id) };
    return { ...data, notes: data.notes.filter(n => n.id !== id) };
  }); setRemoving(null); };

  const found = useMemo(() => workspace.projects.filter(p => p.name.toLowerCase().includes(query.toLowerCase()) || p.description.toLowerCase().includes(query.toLowerCase())), [query, workspace.projects]);
  const choose = (name: string) => { setActive(name); setMenu(false); setPalette(false); };

  return <div className="app-shell">
    <aside className={`sidebar ${menu ? "open" : ""}`}>
      <div className="brand"><span className="brand-mark"><Command size={17} /></span><span>asim<span>.dev</span></span><button onClick={() => setMenu(false)} className="mobile-close" aria-label="Close menu"><X size={18}/></button></div>
      <nav>{nav.map(([group, entries]) => <section key={group}><p className="nav-label">{group}</p>{entries.map(([Icon, label]) => <button key={label} onClick={() => choose(label)} className={`nav-item ${active === label ? "selected" : ""}`}><Icon size={17}/><span>{label}</span>{label === "Bugs" && workspace.issues.filter(issue => !["Fixed", "Closed"].includes(issue.status)).length > 0 && <b>{workspace.issues.filter(issue => !["Fixed", "Closed"].includes(issue.status)).length}</b>}</button>)}</section>)}</nav>
      <div className="sidebar-bottom"><button className="nav-item" onClick={() => choose("Settings")}><Settings size={17}/><span>Settings</span></button><div className="profile"><span>AK</span><div><strong>Asim Khan</strong><small>Personal workspace</small></div><MoreHorizontal size={17}/></div></div>
    </aside>
    {menu && <button className="scrim" onClick={() => setMenu(false)} aria-label="Close navigation" />}
    <main>
      <header className="topbar"><button className="icon-button mobile-menu" onClick={() => setMenu(true)} aria-label="Open menu"><Menu size={20}/></button><button className="search-button" onClick={() => setPalette(true)}><Search size={17}/><span>Search your workspace</span><kbd>⌘ K</kbd></button><div className="top-actions"><button className="icon-button notification" aria-label="Notifications"><Bell size={18}/><i/></button><button className="new-button" onClick={() => setCreate("Project")}><Plus size={18}/><span>New project</span><ChevronDown size={14}/></button></div></header>
      <div className="content">
        <section className="welcome"><div><p className="eyebrow">MONDAY, AUGUST 17</p><h1>{now}, Asim <span>✦</span></h1><p className="muted">Here’s a clear view of what matters in your workspace.</p></div><div className="focus-pill"><span className="pulse"/> <b>Focus mode</b><span>2h 14m</span></div></section>
        {loading ? <DashboardSkeleton /> : active === "Dashboard" ? <>
          <section className="metrics" aria-label="Workspace overview">
            <Metric label="Active projects" value={String(activeProjects.length).padStart(2,"0")} detail={`of ${workspace.projects.length} total`} trend="Current workspace"/><Metric label="Tasks to focus" value={String(workspace.tasks.filter(t => t.status !== "Done").length).padStart(2,"0")} detail={`${workspace.tasks.filter(t => t.due === "Today").length} due today`} trend="On track" warn/><Metric label="Open issues" value={String(workspace.issues.filter(i => !["Fixed","Closed"].includes(i.status)).length).padStart(2,"0")} detail={`${workspace.issues.filter(i => i.severity === "High" || i.severity === "Critical").length} high priority`} trend="Current workspace"/><Metric label="Learning streak" value="12" detail="days in a row" trend="Best: 18 days" purple/>
          </section>
          <section className="grid-two"><div className="panel projects-panel"><PanelHeading title="Continue working" action="View all" onAction={() => choose("Projects")}/><div className="project-list">{activeProjects.slice(0,3).map(p => <article className="project-card" key={p.id}><Initials {...p}/><div className="project-info"><div className="project-title"><h3>{p.name}</h3><span className="status">{p.status}</span></div><p>{p.description}</p><div className="progress-row"><div className="progress"><i style={{ width: `${progress(p.id)}%`, background: p.color }}/></div><strong>{progress(p.id)}%</strong></div><div className="next-task"><span>Next</span><b>{nextTask(p.id)}</b></div></div><div className="project-side"><small>Updated {p.updated}</small><button onClick={() => choose("Projects")} aria-label={`Open ${p.name}`}><ArrowUpRight size={18}/></button></div></article>)}</div></div>
          <div className="panel focus-panel"><PanelHeading title="Today’s focus" action="Add task" onAction={() => setCreate("Task")}/><p className="panel-subtitle">A small list. A meaningful day.</p><div className="focus-list">{workspace.tasks.filter(t => t.focus).slice(0,3).map(t => <FocusTask key={t.id} done={t.status === "Done"} text={t.title} tag={workspace.projects.find(p => p.id === t.projectId)?.name ?? "Learning"} onToggle={() => toggleTask(t.id)}/>)}</div><button className="add-focus" onClick={() => setCreate("Task")}><Plus size={16}/> Add focus item</button></div></section>
          <section className="bottom-grid"><div className="panel activity-panel"><PanelHeading title="Recent activity" action="View history"/><div className="timeline">{activity.map(([kind, text, source, time], i) => <div className="event" key={text}><span className={`event-dot dot-${i}`}><Check size={13}/></span><div><b>{kind}</b><p>{text}</p><small>{source} · {time} ago</small></div></div>)}</div></div><div className="panel momentum"><PanelHeading title="Weekly momentum" action=""/><div className="chart"><div className="bars">{[39,57,32,75,54,90,64].map((h,i)=><div key={i}><i style={{height:`${h}%`}}/><small>{["M","T","W","T","F","S","S"][i]}</small></div>)}</div><div className="chart-caption"><span><b>18h 42m</b> focused this week</span><span className="good">↑ 22%</span></div></div></div></section>
        </> : <WorkspacePage active={active} workspace={workspace} progress={progress} onCreate={setCreate} onToggle={toggleTask} onEdit={setEditing} onDelete={setRemoving} onDuplicate={(id) => { const original = workspace.projects.find(project => project.id === id); if (original) setWorkspace(data => ({ ...data, projects: [{ ...original, id: `project-${Date.now()}`, name: `${original.name} copy`, updated: "Just now" }, ...data.projects] })); }} onArchive={(id) => setWorkspace(data => ({ ...data, projects: data.projects.map(project => project.id === id ? { ...project, status: "Archived", updated: "Just now" } : project) }))}/>} 
      </div>
    </main>
    {palette && <div className="palette-wrap" role="dialog" aria-modal="true" aria-label="Command palette"><button className="scrim" onClick={() => setPalette(false)} aria-label="Close command palette"/><div className="palette"><div className="palette-input"><Search size={19}/><input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Search Asim DevOS…"/><kbd>ESC</kbd></div><div className="palette-results"><p>QUICK ACTIONS</p>{(["Project", "Task", "Note"] as const).map((item,i)=><button key={item} onClick={() => setCreate(item)}><span className="command-symbol">{i === 0 ? "+" : i === 1 ? "✓" : "⌘"}</span>Create {item.toLowerCase()}<small>⌘ {i + 1}</small></button>)}<p>PROJECTS</p>{found.length ? found.map(p=><button key={p.id} onClick={() => choose("Projects")}><Initials {...p}/>{p.name}<small>{p.status}</small></button>) : <div className="no-results">No matching projects</div>}</div></div></div>}
    {create && <CreateDialog type={create} projects={workspace.projects} onClose={() => setCreate(null)} onSubmit={createItem}/>} 
    {editing && <CreateDialog type={editing.type} item={findItem(workspace, editing.type, editing.id)} projects={workspace.projects} onClose={() => setEditing(null)} onSubmit={(type, values) => updateItem(type, editing.id, values)}/>} 
    {removing && <ConfirmDialog title={removing.title} onClose={() => setRemoving(null)} onConfirm={() => deleteItem(removing.type, removing.id)}/>} 
  </div>;
}

function Metric({ label, value, detail, trend, warn, purple }: {label:string;value:string;detail:string;trend:string;warn?:boolean;purple?:boolean}) { return <article className="metric"><p>{label}</p><div><strong>{value}</strong><span>{detail}</span></div><small className={warn ? "warn" : purple ? "purple" : "good"}>{trend}</small></article> }
function PanelHeading({ title, action, onAction }: {title:string; action:string; onAction?: () => void}) { return <div className="panel-heading"><h2>{title}</h2>{action && <button onClick={onAction}>{action}<ArrowUpRight size={14}/></button>}</div> }
function FocusTask({ text, tag, done, onToggle }: {text:string;tag:string;done?:boolean;onToggle?:()=>void}) { return <div className={`focus-task ${done ? "done" : ""}`}><button onClick={onToggle} aria-label={`Mark ${text} complete`}><Check size={14}/></button><span>{text}</span><small>{tag}</small></div> }
function DashboardSkeleton() { return <><section className="metrics">{[1,2,3,4].map(i=><div className="skeleton metric" key={i}/>)}</section><section className="grid-two"><div className="skeleton large"/><div className="skeleton large"/></section><section className="bottom-grid"><div className="skeleton short"/><div className="skeleton short"/></section></> }

function WorkspacePage({ active, workspace, progress, onCreate, onToggle, onEdit, onDelete, onDuplicate, onArchive }: { active:string; workspace:Workspace; progress:(id:string)=>number; onCreate:(type:ItemType)=>void; onToggle:(id:string)=>void; onEdit:(item:{type:ItemType;id:string})=>void; onDelete:(item:{type:ItemType;id:string;title:string})=>void; onDuplicate:(id:string)=>void; onArchive:(id:string)=>void }) {
  const config: Record<string, { title:string; description:string; create?: ItemType }> = {
    Projects: { title:"Projects", description:"The work you are actively shaping.", create:"Project" }, Tasks: { title:"Tasks", description:"Keep momentum with a clear next action.", create:"Task" }, Ideas: { title:"Idea vault", description:"A calm home for promising directions.", create:"Idea" }, Notes: { title:"Knowledge base", description:"Your durable developer memory.", create:"Note" }, Bugs: { title:"Issues", description:"Track the problems worth resolving.", create:"Issue" }, GitHub: { title:"GitHub", description:"Repository connections will appear here." }, Deployments: { title:"Deployments", description:"A clear record of what is live." }, Databases: { title:"Databases", description:"Metadata only—never expose secrets." }, Roadmap: { title:"Learning roadmap", description:"Develop your skills with focused intent." }, Technologies: { title:"Technology library", description:"The tools in your growing stack." }, Settings: { title:"Settings", description:"Personalize your workspace." }
  };
  const current = config[active] ?? { title: active, description: "Your personal developer workspace." };
  const type: ItemType | null = active === "Projects" ? "Project" : active === "Tasks" ? "Task" : active === "Ideas" ? "Idea" : active === "Notes" ? "Note" : active === "Bugs" ? "Issue" : null;
  const items = active === "Projects" ? workspace.projects.map(p => ({ id:p.id, title:p.name, meta:p.status, detail:p.description, right:`${progress(p.id)}%` })) : active === "Tasks" ? workspace.tasks.map(t => ({ id:t.id, title:t.title, meta:t.status, detail:workspace.projects.find(p => p.id === t.projectId)?.name ?? "No project", right:t.due })) : active === "Ideas" ? workspace.ideas.map(i => ({ id:i.id, title:i.title, meta:i.status, detail:i.category, right:i.createdAt })) : active === "Notes" ? workspace.notes.map(n => ({ id:n.id, title:n.title, meta:n.category, detail:"Personal note", right:n.updated })) : active === "Bugs" ? workspace.issues.map(i => ({ id:i.id, title:i.title, meta:i.status, detail:`${i.severity} · ${workspace.projects.find(p=>p.id===i.projectId)?.name ?? "No project"}`, right:i.createdAt })) : [];
  if (active === "Projects") return <section className="workspace-page"><div className="page-title"><div><p className="eyebrow">WORKSPACE / PROJECTS</p><h1>Projects</h1><p className="muted">The work you are actively shaping.</p></div><button className="new-button" onClick={() => onCreate("Project")}><Plus size={17}/>New project</button></div>{workspace.projects.length ? <div className="project-card-grid">{workspace.projects.map(project => { const tasks = workspace.tasks.filter(task => task.projectId === project.id); const completed = tasks.filter(task => task.status === "Done").length; const issues = workspace.issues.filter(issue => issue.projectId === project.id && !["Fixed", "Closed"].includes(issue.status)).length; return <ProjectCard key={project.id} project={{ ...project, completedTasks: completed, totalTasks: tasks.length, openIssues: issues, technologies: ["React", "TypeScript", "Next.js", "Prisma"] }} onEdit={() => onEdit({ type:"Project", id:project.id })} onDelete={() => onDelete({ type:"Project", id:project.id, title:project.name })} onDuplicate={() => onDuplicate(project.id)} onArchive={() => onArchive(project.id)}/>; })}</div> : <div className="empty-state panel"><Sparkles size={28}/><h2>No projects yet</h2><p>Your development workspace is ready.</p><button className="new-button" onClick={() => onCreate("Project")}><Plus size={16}/>Create first project</button></div>}</section>;
  return <section className="workspace-page"><div className="page-title"><div><p className="eyebrow">WORKSPACE / {active.toUpperCase()}</p><h1>{current.title}</h1><p className="muted">{current.description}</p></div>{current.create && <button className="new-button" onClick={() => onCreate(current.create!)}><Plus size={17}/>New {current.create.toLowerCase()}</button>}</div>{items.length ? <div className="collection panel">{items.map(item => <article className="collection-row" key={item.id}><span className="row-mark">{item.title.slice(0,1)}</span><div><h3>{item.title}</h3><p>{item.detail}</p></div><span className="status">{item.meta}</span><small>{item.right}</small>{active === "Tasks" && <button className="task-done" onClick={() => onToggle(item.id)} aria-label={`Complete ${item.title}`}><Check size={15}/></button>}{type && <div className="row-actions"><button onClick={() => onEdit({type,id:item.id})}>Edit</button><button onClick={() => onDelete({type,id:item.id,title:item.title})}>Delete</button></div>}</article>)}</div> : <div className="empty-state panel"><Sparkles size={28}/><h2>{current.title} is ready when you are</h2><p>{active === "Bugs" ? "No open issues need your attention." : "Connect this area as you build out your workspace."}</p>{current.create && <button className="new-button" onClick={() => onCreate(current.create!)}><Plus size={16}/>Create first {current.create.toLowerCase()}</button>}</div>}</section>
}

function CreateDialog({ type, item, projects, onClose, onSubmit }: { type:ItemType; item?: any; projects:Project[]; onClose:()=>void; onSubmit:(type:ItemType,values:Record<string,string>)=>void }) {
  const submit = (form: FormData) => { const values = Object.fromEntries(form.entries()) as Record<string,string>; if (values.title?.trim()) onSubmit(type, values); };
  const itemProject = item?.projectId ?? projects[0]?.id;
  return <div className="dialog-wrap" role="dialog" aria-modal="true" aria-labelledby="create-title"><button className="scrim" aria-label="Close dialog" onClick={onClose}/><form action={submit} className="dialog"><div className="dialog-head"><div><p className="eyebrow">{item ? "EDIT ITEM" : "NEW ITEM"}</p><h2 id="create-title">{item ? "Edit" : "Create"} {type.toLowerCase()}</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="Close"><X size={20}/></button></div><label>Title<input required name="title" defaultValue={item?.title ?? item?.name ?? ""} autoFocus placeholder={`Give this ${type.toLowerCase()} a clear name`}/></label>{type === "Project" && <label>Description<textarea name="description" defaultValue={item?.description ?? ""} placeholder="What are you building?"/></label>}{(type === "Task" || type === "Issue") && <><label>Project<select name="projectId" defaultValue={itemProject}>{projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>{type === "Task" && <label>Due date<input name="due" defaultValue={item?.due ?? ""} placeholder="Today, Friday, or a date"/></label>}</>}{(type === "Idea" || type === "Note") && <label>Category<input name="category" defaultValue={item?.category ?? ""} placeholder="e.g. React, Tooling, General"/></label>}<div className="dialog-actions"><button type="button" className="cancel" onClick={onClose}>Cancel</button><button className="new-button" type="submit"><Plus size={16}/>{item ? "Save changes" : `Create ${type.toLowerCase()}`}</button></div></form></div>
}

function findItem(workspace: Workspace, type: ItemType, id: string) {
  if (type === "Project") return workspace.projects.find(item => item.id === id);
  if (type === "Task") return workspace.tasks.find(item => item.id === id);
  if (type === "Idea") return workspace.ideas.find(item => item.id === id);
  if (type === "Issue") return workspace.issues.find(item => item.id === id);
  return workspace.notes.find(item => item.id === id);
}

function ConfirmDialog({ title, onClose, onConfirm }: { title:string; onClose:()=>void; onConfirm:()=>void }) {
  return <div className="dialog-wrap" role="alertdialog" aria-modal="true" aria-labelledby="delete-title"><button className="scrim" aria-label="Cancel deletion" onClick={onClose}/><section className="dialog confirm"><div className="dialog-head"><div><p className="eyebrow">CONFIRM DELETION</p><h2 id="delete-title">Delete “{title}”?</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={20}/></button></div><p>This cannot be undone. Deleting a project also removes its tasks and issues.</p><div className="dialog-actions"><button className="cancel" onClick={onClose}>Cancel</button><button className="delete-button" onClick={onConfirm}>Delete permanently</button></div></section></div>;
}
