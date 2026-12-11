function RetryButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="text-sm font-semibold text-secondary-deep underline">
      Retry
    </button>
  )
}

export default RetryButton
