type Props = {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}

export default function Pagination({ page, totalPages, onPageChange }: Props) {
  if (totalPages <= 1) return null
  const canPrev = page > 1
  const canNext = page < totalPages

  const go = (p: number) => () => onPageChange(p)

  // Build a small window of pages
  const pages: number[] = []
  const start = Math.max(1, page - 2)
  const end = Math.min(totalPages, start + 4)
  for (let i = start; i <= end; i++) pages.push(i)

  return (
    <div className="pagination" role="navigation" aria-label="Pagination">
      <button className="btn" onClick={go(1)} disabled={!canPrev} aria-label="First page">«</button>
      <button className="btn" onClick={go(page - 1)} disabled={!canPrev} aria-label="Previous page">‹</button>
      {pages.map((p) => (
        <button
          key={p}
          className={`btn page ${p === page ? 'active' : ''}`}
          onClick={go(p)}
          aria-current={p === page ? 'page' : undefined}
        >
          {p}
        </button>
      ))}
      <button className="btn" onClick={go(page + 1)} disabled={!canNext} aria-label="Next page">›</button>
      <button className="btn" onClick={go(totalPages)} disabled={!canNext} aria-label="Last page">»</button>
    </div>
  )
}
