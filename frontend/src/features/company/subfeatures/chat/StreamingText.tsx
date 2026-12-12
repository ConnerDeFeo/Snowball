import Markdown from '../../../../shared/Markdown'
import { splitBlocks } from '../../../../shared/markdownBlocks'
import { useSmoothText } from '../../../../hooks/useSmoothText'

interface StreamingTextProps {
  text: string
  streaming: boolean
}

function StreamingText({ text, streaming }: StreamingTextProps) {
  const shown = useSmoothText(text, streaming)
  if (!streaming) return <Markdown>{shown}</Markdown>

  // While streaming, finished blocks keep the same text, so the memoized Markdown skips them
  // and only the last, still-growing block is parsed each frame.
  return (
    <div className="flex flex-col gap-2">
      {splitBlocks(shown).map((block, i) => (
        <Markdown key={i}>{block}</Markdown>
      ))}
    </div>
  )
}

export default StreamingText
