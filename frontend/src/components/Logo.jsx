// Height in px for each size; width is auto to preserve the logo's aspect ratio
const SIZES = {
  sm: 36,
  md: 52,
  lg: 72,
}

function Logo({ size = 'md' }) {
  const height = SIZES[size] ?? SIZES.md

  return (
    <img
      src="/YT-Logo.png"
      alt="YT-Gurukul – Learn · Practice · Stay Consistent"
      height={height}
      style={{ height: `${height}px`, width: 'auto' }}
      className="object-contain"
    />
  )
}

export default Logo
