export function issueDays(invoices: { issuedOn: string }[]): { day: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const { issuedOn } of invoices) {
    if (issuedOn) counts.set(issuedOn, (counts.get(issuedOn) ?? 0) + 1)
  }
  return [...counts].map(([day, count]) => ({ day, count })).sort((a, b) => b.day.localeCompare(a.day))
}
