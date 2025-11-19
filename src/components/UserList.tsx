import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { fetchUsers, deleteUser } from '../apiClient'
import Loading from './Loading'
import Skeleton from './Skeleton'
import ConfirmModal from './ConfirmModal'
import type { User } from '../types'
import Pagination from './Pagination'

// Home page: shows all users with actions
export default function UserList() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState<number>(1)
  const [pageSize, setPageSize] = useState<number>(5)
  const [modalOpen, setModalOpen] = useState<boolean>(false)
  const [userToDelete, setUserToDelete] = useState<{ id?: number; name?: string } | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    let mounted = true
    setLoading(true)
    fetchUsers()
      .then((data) => { if (mounted) setUsers(data) })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Failed to load users'))
      .finally(() => setLoading(false))
    return () => { mounted = false }
  }, [])

  function openDeleteModal(id: number | undefined, name: string | undefined) {
    if (!id) return
    setUserToDelete({ id, name })
    setModalOpen(true)
  }

  async function confirmDelete() {
    if (!userToDelete?.id) return
    try {
      await deleteUser(userToDelete.id)
      setUsers((s) => s.filter((u) => u.id !== userToDelete.id))
      toast.success(`${userToDelete.name || 'User'} deleted successfully!`, {
        position: "top-right",
        autoClose: 3000,
      })
    } catch (err) {
      toast.error('Delete failed: ' + (err instanceof Error ? err.message : String(err)), {
        position: "top-right",
        autoClose: 4000,
      })
    } finally {
      setModalOpen(false)
      setUserToDelete(null)
    }
  }

  function cancelDelete() {
    setModalOpen(false)
    setUserToDelete(null)
  }

  const total = users.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * pageSize
  const end = start + pageSize
  const pageItems = users.slice(start, end)

  return (
    <section className="fade-in">
      <div className="list-header">
        <h2>Users</h2>
        <div>
          <button className="btn primary" onClick={() => navigate('/users/new')}>
            Add User
          </button>
        </div>
      </div>

      {error && <div className="error" role="alert">{error}</div>}

      {loading && (
        <div className="table-responsive table-viewport">
          <table className="users-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}>
                  <td><Skeleton lines={1} /></td>
                  <td><Skeleton lines={1} /></td>
                  <td><Skeleton lines={1} /></td>
                  <td><Skeleton lines={1} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && !error && (
        <>
        {/* Desktop Table View */}
        <div className="table-responsive table-viewport">
          <table className="users-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((u) => (
                <tr key={u.id} className="row-hover">
                  <td>
                    <Link to={`/users/${u.id}`} className="link-underline">{u.name}</Link>
                  </td>
                  <td>{u.email}</td>
                  <td>{u.phone}</td>
                  <td>
                    <Link className="btn small" to={`/users/${u.id}/edit`}>
                      Edit
                    </Link>
                    <button className="btn small danger" onClick={() => openDeleteModal(u.id, u.name)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="user-cards">
          {pageItems.map((u) => (
            <div key={u.id} className="user-card">
              <div className="user-card-header">
                <h3 className="user-card-name">
                  <Link to={`/users/${u.id}`}>{u.name}</Link>
                </h3>
              </div>
              <div className="user-card-body">
                <div className="user-card-row">
                  <span className="user-card-label">Email:</span>
                  <span className="user-card-value">{u.email}</span>
                </div>
                <div className="user-card-row">
                  <span className="user-card-label">Phone:</span>
                  <span className="user-card-value">{u.phone}</span>
                </div>
              </div>
              <div className="user-card-actions">
                <Link className="btn small" to={`/users/${u.id}/edit`}>
                  Edit
                </Link>
                <button className="btn small danger" onClick={() => openDeleteModal(u.id, u.name)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="list-footer">
          <div className="page-size">
            <label>
              Rows per page
              <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1) }}>
                {[5, 10, 15, 20].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
          </div>
          <Pagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />
        </div>
        </>
      )}

      <ConfirmModal
        isOpen={modalOpen}
        title="Delete User"
        message={`Are you sure you want to delete ${userToDelete?.name || 'this user'}? This action cannot be undone.`}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
        confirmText="Delete"
        cancelText="Cancel"
        danger={true}
      />
    </section>
  )
}
