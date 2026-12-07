const CONNECTORS = ['da', 'das', 'de', 'do', 'dos', 'e']

export function invoiceFileName(recipient: string, accessKey: string): string {
  const joined = recipient
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((word, index) => {
      const lower = word.toLowerCase()
      return index > 0 && CONNECTORS.includes(lower) ? lower : lower[0].toUpperCase() + lower.slice(1)
    })
    .join('')

  return `${joined || `${accessKey}-nfe`}.xml`
}

export function numberedFileName(position: number, total: number, fileName: string): string {
  return `${String(position).padStart(Math.max(2, String(total).length), '0')}-${fileName}`
}
