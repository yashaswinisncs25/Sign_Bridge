export default function ConfettiBurst({ active }) {
  if (!active) return null
  const pieces = Array.from({ length: 24 }, (_, i) => i)
  return (
    <div className="confetti-layer" aria-hidden="true">
      {pieces.map((i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{
            left: `${(i * 4.2) % 100}%`,
            animationDelay: `${(i % 6) * 0.08}s`,
            backgroundColor: ['#10b981', '#38bdf8', '#f59e0b', '#ec4899', '#8b5cf6'][i % 5]
          }}
        />
      ))}
    </div>
  )
}
