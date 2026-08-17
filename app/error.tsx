"use client";

export default function ErrorBoundary({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "#0a0c10", color: "#eef1f6", fontFamily: "Inter, Arial, sans-serif" }}>
    <section style={{ maxWidth: 420, textAlign: "center" }}>
      <p style={{ color: "#7dd3fc", fontSize: 12, letterSpacing: 1.5 }}>ASIM DEVOS</p>
      <h1 style={{ fontSize: 24 }}>Something interrupted the workspace.</h1>
      <p style={{ color: "#94a3b8", lineHeight: 1.6 }}>Your saved data remains in this browser. Try loading the workspace again.</p>
      <button onClick={reset} style={{ marginTop: 14, border: 0, borderRadius: 6, padding: "10px 14px", background: "#e7edf6", color: "#10151d", fontWeight: 700, cursor: "pointer" }}>Try again</button>
    </section>
  </main>;
}
