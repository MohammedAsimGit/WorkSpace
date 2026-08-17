import Link from "next/link";

export default async function ProjectWorkspace({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const title = projectId.split("-").map(word => word[0]?.toUpperCase() + word.slice(1)).join(" ");
  return <main style={{ minHeight: "100vh", padding: "48px", color: "#eef1f6", background: "#0a0c10", fontFamily: "Inter, Arial, sans-serif" }}><Link href="/" style={{ color: "#7dd3fc", textDecoration: "none", fontSize: 13 }}>← Back to workspace</Link><p style={{ color: "#778394", fontSize: 11, letterSpacing: 1.4, marginTop: 44 }}>PROJECT WORKSPACE</p><h1 style={{ fontSize: 34, letterSpacing: -1.5 }}>{title}</h1><p style={{ color: "#94a3b8", maxWidth: 540 }}>This is the dedicated project workspace. Connect the authenticated Prisma data layer to show project tasks, notes, milestones, and activity here.</p></main>;
}
