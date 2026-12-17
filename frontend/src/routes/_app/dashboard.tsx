import { createFileRoute, redirect } from '@tanstack/react-router'

// The dashboard was folded into the workspace; old links and bookmarks land there.
export const Route = createFileRoute('/_app/dashboard')({
  beforeLoad: () => {
    throw redirect({ to: '/workspace' })
  },
})
