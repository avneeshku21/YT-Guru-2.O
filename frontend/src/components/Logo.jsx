function Logo({ size = 'md' }) {
  const sizes = {
    sm: { img: 32, text: 'text-lg' },
    md: { img: 44, text: 'text-2xl' },
    lg: { img: 56, text: 'text-3xl' },
  }

  const { img, text } = sizes[size] || sizes.md

  return (
    <div className="flex items-center gap-2">
      <img
        src="/YT-Logo.png"
        alt="YT-Gurukul logo"
        width={img}
        height={img}
        className="object-contain"
      />
      <span className={`${text} font-bold text-indigo-700 tracking-tight`}>
        YT-Gurukul
      </span>
    </div>
  )
}

export default Logo
