"use client";

import { useEffect, useRef, useState } from "react";
import { Archive, Copy, MoreVertical, Pencil, Trash2 } from "lucide-react";

type Props = { onOpen: () => void; onEdit: () => void; onDuplicate: () => void; onArchive: () => void; onDelete: () => void };

export function ProjectCardMenu({ onOpen, onEdit, onDuplicate, onArchive, onDelete }: Props) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  useEffect(() => { const close = (event: MouseEvent) => { if (!menu.current?.contains(event.target as Node)) setOpen(false); }; window.addEventListener("mousedown", close); return () => window.removeEventListener("mousedown", close); }, []);
  const action = (callback: () => void) => { callback(); setOpen(false); };
  return <div className="project-menu" ref={menu} onClick={event => event.stopPropagation()}><button type="button" className="project-more" onClick={() => setOpen(value => !value)} aria-label="Project actions" aria-expanded={open}><MoreVertical size={18}/></button>{open && <div className="project-menu-popover" role="menu"><button onClick={() => action(onOpen)}>Open project</button><button onClick={() => action(onEdit)}><Pencil size={14}/>Edit</button><button onClick={() => action(onDuplicate)}><Copy size={14}/>Duplicate</button><button onClick={() => action(onArchive)}><Archive size={14}/>Archive</button><button className="danger" onClick={() => action(onDelete)}><Trash2 size={14}/>Delete</button></div>}</div>;
}
