import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { fetchUser } from '../apiClient'
import Loading from './Loading'
import type { User } from '../types'

// Detail page: displays one user's info
export default function UserDetail() {
  const { id } = useParams()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    let mounted = true
    setLoading(true)
    fetchUser(id)
      .then((data) => { if (mounted) setUser(data) })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Failed to load user'))
      .finally(() => setLoading(false))
    return () => { mounted = false }
  }, [id])

  if (loading) return <Loading label="Loading user..." />
  if (error) return <div className="error" role="alert">{error}</div>
  if (!user) return <div className="center">No user found</div>

  return (
    <article className="card fade-in">
      <h2>{user.name}</h2>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Phone:</strong> {user.phone}</p>
      <p><strong>Website:</strong> {user.website}</p>
      <p><strong>Company:</strong> {user.company?.name}</p>
      <div className="actions">
        <Link className="btn" to={`/users/${user.id}/edit`}>Edit</Link>
        <Link className="btn" to="/">Back</Link>
      </div>
    </article>
  )
}
