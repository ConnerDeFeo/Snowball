function UsFlag({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 19 13" className={className} aria-hidden="true">
      <rect width="19" height="13" fill="#fff" />
      {[0, 2, 4, 6, 8, 10, 12].map((y) => (
        <rect key={y} y={y} width="19" height="1" fill="#b22234" />
      ))}
      <rect width="9" height="7" fill="#3c3b6e" />
    </svg>
  )
}

export default UsFlag
