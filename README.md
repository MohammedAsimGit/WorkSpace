# Asim DevOS

A dark-first personal developer workspace for projects, tasks, ideas and notes.

## Current release

- Premium responsive dashboard and mobile navigation
- Project progress calculated from completed tasks
- Working creation flows for projects, tasks, ideas and notes
- Command palette (`Ctrl/Cmd + K`)
- Skeleton loading states, empty states and reduced-motion support
- Local browser persistence using the versioned `asim-devos:v1` cache key

## Run locally

```bash
npm install
npm run dev
```

## Data architecture

The first release persists workspace data in the browser so it is immediately usable without credentials. The UI state is isolated behind a `Workspace` model in `components/devos.tsx`; replace the state load/save boundary with authenticated Server Actions and Prisma queries when connecting PostgreSQL. Never store production secrets in the browser cache.

## Production next steps

1. Add Prisma models and PostgreSQL migrations.
2. Protect every query and mutation with the authenticated user identity.
3. Move cacheable reads to server components and use Next revalidation/tags after mutations.
4. Add Zod schemas and rate limiting to all server actions.
