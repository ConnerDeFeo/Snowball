interface TileProps {
  children: React.ReactNode
  onClick: () => void
}

function Tile({ children, onClick }: TileProps) {
  return (
    <button
      onClick={onClick}
      className="cursor-pointer rounded-2xl border border-secondary-ice bg-white/70 p-4 text-left shadow-lg shadow-secondary/20 backdrop-blur transition-colors hover:bg-white"
    >
      {children}
    </button>
  )
}

export default Tile
