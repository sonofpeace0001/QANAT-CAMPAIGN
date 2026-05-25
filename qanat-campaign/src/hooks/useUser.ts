import { useState, useEffect, useCallback } from 'react'
import type { User, TaskId } from '@/types'

export function useUser () {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [connecting, setConnecting] = useState(false)

  // Load current session on mount
  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then(r => r.json())
      .then(({ user }) => setUser(user ?? null))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  // Redirect to Twitter OAuth — real flow, no mock
  const connectTwitter = useCallback(() => {
    setConnecting(true)
    window.location.href = '/api/auth/twitter'
  }, [])

  const disconnect = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' })
    setUser(null)
  }, [])

  const completeTask = useCallback(async (taskId: TaskId) => {
    const res = await fetch(`/api/users/tasks/${taskId}`, {
      method: 'POST',
      credentials: 'include',
    })
    const data = await res.json()
    if (res.ok && data.ok) {
      setUser(prev => prev ? {
        ...prev,
        tasks_completed: data.tasks_completed,
        total_earnings: data.total_points,
      } : prev)
    }
  }, [])

  return { user, loading, connecting, connectTwitter, disconnect, completeTask }
}
