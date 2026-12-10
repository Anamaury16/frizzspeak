interface AppBrandProps {
  size?: 'sm' | 'md' | 'lg'
}

const sizeClass = {
  sm: 'text-xl',
  md: 'text-2xl',
  lg: 'text-3xl',
}

export default function AppBrand({ size = 'md' }: AppBrandProps) {
  return (
    <span
      className={`shrink-0 select-none ${sizeClass[size]}`}
      style={{
        fontFamily: "'Pacifico', cursive",
        background: 'linear-gradient(90deg, #1E88FF 0%, #8B5CF6 60%, #EC4899 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
      }}
    >
      FrizzSpeak
    </span>
  )
}
