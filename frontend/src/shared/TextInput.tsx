interface TextInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  inputRef?: React.Ref<HTMLInputElement>
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void
  onSelect?: (e: React.SyntheticEvent<HTMLInputElement>) => void
  onBlur?: () => void
}

function TextInput({ value, onChange, placeholder, inputRef, onKeyDown, onSelect, onBlur }: TextInputProps) {
  return (
    <input
      ref={inputRef}
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onKeyDown}
      onSelect={onSelect}
      onBlur={onBlur}
      placeholder={placeholder}
      className="w-full rounded-lg border border-secondary-ice bg-primary px-4 py-2.5 text-slate-800 placeholder:text-slate-400 focus:border-secondary focus:ring-2 focus:ring-secondary/50 focus:outline-none"
    />
  )
}

export default TextInput
