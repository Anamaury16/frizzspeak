interface SkeletonCardProps {
  lines?: number
  className?: string
}

export default function SkeletonCard({ lines = 3, className = '' }: SkeletonCardProps) {
  return (
    <div className={`bg-white rounded-2xl p-5 animate-pulse ${className}`}>
      {/* Title placeholder */}
      <div className="h-5 bg-night/10 rounded-lg w-2/3 mb-4" />

      {/* Line placeholders */}
      <div className="flex flex-col gap-2.5">
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className="h-3.5 bg-night/10 rounded-lg"
            style={{ width: i === lines - 1 ? '60%' : '100%' }}
          />
        ))}
      </div>
    </div>
  )
}
