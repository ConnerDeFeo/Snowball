// One cell across the whole table, as wide as the visible area even when the
// table is scrolled sideways.
function FullRow({ span, children }: { span: number; children: React.ReactNode }) {
  return (
    <tr className="border-b border-secondary-ice/60">
      <td colSpan={span}>
        <div className="sticky left-0 w-[100cqw] pb-3">{children}</div>
      </td>
    </tr>
  )
}

export default FullRow
