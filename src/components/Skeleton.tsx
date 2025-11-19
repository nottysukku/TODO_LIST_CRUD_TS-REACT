// Generic skeleton block(s) with shimmer animation
// Use for loading placeholders to reduce layout shift
export default function Skeleton({ lines = 1 }: { lines?: number }) {
  return (
    <div aria-hidden>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="skeleton" />
      ))}
    </div>
  )
}
