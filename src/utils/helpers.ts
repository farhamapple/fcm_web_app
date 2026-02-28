export function truncateString(str: string, maxLength: number = 20): string {
  if (str.length <= maxLength) return str
  return str.substring(0, maxLength) + '...'
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

export function formatTimestamp(timestamp: unknown): string {
  if (!timestamp) return '-'
  const ts = timestamp as { toDate?: () => Date }
  const date = ts.toDate ? ts.toDate() : new Date(timestamp as string)
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}
