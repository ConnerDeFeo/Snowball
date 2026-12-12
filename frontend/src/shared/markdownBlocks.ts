// Splits markdown into blocks at blank lines, never inside a ``` code fence.
export function splitBlocks(text: string): string[] {
  const blocks: string[] = []
  let current: string[] = []
  let inFence = false

  for (const line of text.split('\n')) {
    if (line.trimStart().startsWith('```')) inFence = !inFence
    if (!inFence && line.trim() === '') {
      if (current.length) blocks.push(current.join('\n'))
      current = []
    } else {
      current.push(line)
    }
  }
  if (current.length) blocks.push(current.join('\n'))
  return blocks
}
