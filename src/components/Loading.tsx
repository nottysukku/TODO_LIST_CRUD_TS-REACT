// Small spinner and label for async tasks
export default function Loading({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="loading" role="status" aria-live="polite">
      <span className="spinner" aria-hidden />
      <span className="loading-label">{label}</span>
    </div>
  )
}
