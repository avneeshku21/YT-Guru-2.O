// Height in px for each size; width is auto to preserve the logo's aspect ratio
const SIZES = {
  sm: 36,
  md: 52,
  lg: 72,
}

function Logo({ size = 'md' }) {
  const height = SIZES[size] ?? SIZES.md

  return (
    // In dark mode wrap in a white pill so the PNG's white background blends
    <span className="inline-flex items-center rounded-xl dark:bg-white dark:px-2 dark:py-0.5">
      <img
        src="/YT-Logo.png"
        alt="YT-Gurukul – Learn · Practice · Stay Consistent"
        height={height}
        style={{ height: `${height}px`, width: 'auto' }}
        className="object-contain"
      />
    </span>
  )
}

export default Logo
