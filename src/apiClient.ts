// Typed API client for JSONPlaceholder user endpoints
// Provides CRUD-like methods used by the app components.
import type { User } from './types'

const BASE = 'https://jsonplaceholder.typicode.com'

async function handleRes<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || res.statusText)
  }
  return res.json() as Promise<T>
}

export async function fetchUsers(): Promise<User[]> {
  const res = await fetch(`${BASE}/users`)
  return handleRes<User[]>(res)
}

export async function fetchUser(id: string | number): Promise<User> {
  const res = await fetch(`${BASE}/users/${id}`)
  return handleRes<User>(res)
}

export async function createUser(data: User): Promise<User> {
  const res = await fetch(`${BASE}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return handleRes<User>(res)
}

export async function updateUser(id: string | number, data: User): Promise<User> {
  const res = await fetch(`${BASE}/users/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return handleRes<User>(res)
}

export async function deleteUser(id: string | number): Promise<boolean> {
  const res = await fetch(`${BASE}/users/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Failed to delete')
  return true
}
