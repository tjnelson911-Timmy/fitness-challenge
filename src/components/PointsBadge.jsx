export default function PointsBadge({ points, size = 'md' }) {
  const textSize = size === 'lg' ? 'text-lg' : 'text-sm'

  return (
    <span className={`${textSize} font-bold text-accent tabular-nums`}>
      {points}
    </span>
  )
}
