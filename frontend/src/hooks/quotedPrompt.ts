const LEAD_IN = 'Replying to this part of your earlier answer:'

// The text sent to the agent: the quoted passage, marked line by line, then the question.
export function quotedPrompt(text: string, quote: string | null): string {
  if (!quote) return text
  const quoted = quote.split('\n').map((line) => `> ${line}`).join('\n')
  return `${LEAD_IN}\n${quoted}\n\n${text}`
}
