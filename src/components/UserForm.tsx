import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { createUser, updateUser, fetchUser } from '../apiClient'
import Loading from './Loading'
import ConfirmModal from './ConfirmModal'
import type { User } from '../types'

// Empty model for the form
const empty: User = { name: '', email: '', phone: '', website: '' }

// Create/Edit user form with validation
export default function UserForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const [model, setModel] = useState<User>(empty)
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [modalOpen, setModalOpen] = useState<boolean>(false)
  const [modalAction, setModalAction] = useState<'cancel' | 'save' | null>(null)
  const navigate = useNavigate()

  // Load user data when editing
  useEffect(() => {
    if (!isEdit || !id) return
    setLoading(true)
    fetchUser(id)
      .then((data) => setModel({ name: data.name || '', email: data.email || '', phone: data.phone || '', website: data.website || '' }))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Failed to load'))
      .finally(() => setLoading(false))
  }, [id, isEdit])

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target
    setModel((m) => ({ ...m, [name]: value }))
  }

  function onBlur(e: React.FocusEvent<HTMLInputElement>) {
    const { name } = e.target
    setTouched((t) => ({ ...t, [name]: true }))
  }

  function isValidEmail(v: string) {
    return /.+@.+\..+/.test(v)
  }
  function isValidPhone(v?: string) {
    if (!v) return true
    return /^[+\d][\d\s().-]{3,}$/.test(v)
  }
  function isValidUrl(v?: string) {
    if (!v) return true
    try { new URL(v.startsWith('http') ? v : `https://${v}`); return true } catch { return false }
  }

  // Compute errors reactively
  const errors = useMemo(() => {
    const e: Record<string, string> = {}
    if (!model.name?.trim()) e.name = 'Name is required'
    else if (model.name.trim().length < 2) e.name = 'Name must be at least 2 characters'
    if (!model.email?.trim()) e.email = 'Email is required'
    else if (!isValidEmail(model.email)) e.email = 'Enter a valid email'
    if (model.phone && !isValidPhone(model.phone)) e.phone = 'Enter a valid phone number'
    if (model.website && !isValidUrl(model.website)) e.website = 'Enter a valid URL (e.g. example.com)'
    return e
  }, [model])

  const hasErrors = Object.keys(errors).length > 0

  function openModal(action: 'cancel' | 'save') {
    setModalAction(action)
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
    setModalAction(null)
  }

  async function handleConfirm() {
    if (modalAction === 'cancel') {
      closeModal()
      navigate(-1)
      return
    }

    if (modalAction === 'save') {
      closeModal()
      await performSave()
    }
  }

  async function performSave() {
    setLoading(true)
    try {
      if (isEdit && id) {
        await updateUser(id, model)
        toast.success(`${model.name} updated successfully!`, {
          position: "top-right",
          autoClose: 3000,
        })
      } else {
        const res = await createUser(model)
        toast.success(`${model.name} created successfully! ID: ${res.id ?? 'n/a'}`, {
          position: "top-right",
          autoClose: 3000,
        })
      }
      navigate('/')
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Save failed'
      setError(errorMsg)
      toast.error(errorMsg, {
        position: "top-right",
        autoClose: 4000,
      })
    } finally {
      setLoading(false)
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setTouched({ name: true, email: true, phone: true, website: true })
    if (hasErrors) return
    openModal('save')
  }

  return (
    <section className="fade-in">
      <h2>{isEdit ? 'Edit User' : 'Create User'}</h2>
      {error && <div className="error" role="alert">{error}</div>}

      <form className="form" onSubmit={onSubmit} noValidate>
        <label>
          Name
          <input
            name="name"
            value={model.name}
            onChange={onChange}
            onBlur={onBlur}
            aria-invalid={Boolean(touched.name && errors.name)}
            aria-describedby="name-error"
            placeholder="Jane Doe" />
          {touched.name && errors.name && (
            <span id="name-error" className="field-error">{errors.name}</span>
          )}
        </label>
        <label>
          Email
          <input
            name="email"
            type="email"
            value={model.email}
            onChange={onChange}
            onBlur={onBlur}
            aria-invalid={Boolean(touched.email && errors.email)}
            aria-describedby="email-error"
            placeholder="jane@example.com" />
          {touched.email && errors.email && (
            <span id="email-error" className="field-error">{errors.email}</span>
          )}
        </label>
        <label>
          Phone
          <input
            name="phone"
            value={model.phone || ''}
            onChange={onChange}
            onBlur={onBlur}
            aria-invalid={Boolean(touched.phone && errors.phone)}
            aria-describedby="phone-error"
            placeholder="+1 555-123-4567" />
          {touched.phone && errors.phone && (
            <span id="phone-error" className="field-error">{errors.phone}</span>
          )}
        </label>
        <label>
          Website
          <input
            name="website"
            value={model.website || ''}
            onChange={onChange}
            onBlur={onBlur}
            aria-invalid={Boolean(touched.website && errors.website)}
            aria-describedby="website-error"
            placeholder="example.com" />
          {touched.website && errors.website && (
            <span id="website-error" className="field-error">{errors.website}</span>
          )}
        </label>
        <div className="form-actions">
          <button className="btn primary" disabled={loading || hasErrors}>
            {loading ? 'Saving...' : 'Save'}
          </button>
          <button type="button" className="btn" onClick={() => openModal('cancel')}>Cancel</button>
        </div>
      </form>

      {loading && <Loading label={isEdit ? 'Updating user...' : 'Creating user...'} />}

      <ConfirmModal
        isOpen={modalOpen}
        title={modalAction === 'cancel' ? 'Cancel Changes' : isEdit ? 'Update User' : 'Create User'}
        message={
          modalAction === 'cancel'
            ? 'Are you sure you want to cancel? All changes will be lost.'
            : isEdit
            ? `Are you sure you want to update ${model.name}?`
            : `Are you sure you want to create ${model.name}?`
        }
        onConfirm={handleConfirm}
        onCancel={closeModal}
        confirmText={modalAction === 'cancel' ? 'Yes, Cancel' : 'Confirm'}
        cancelText="Go Back"
        danger={modalAction === 'cancel'}
      />
    </section>
  )
}
