export interface ZipEntry {
  name: string
  content: string
}

const TABLE = Array.from({ length: 256 }, (_, index) => {
  let value = index
  for (let bit = 0; bit < 8; bit++) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
  return value >>> 0
})

export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff
  for (const byte of bytes) crc = TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

type Field = [value: number, size: 2 | 4]

function record(fields: Field[], ...tail: Uint8Array[]): Uint8Array {
  const head = fields.reduce((total, [, size]) => total + size, 0)
  const bytes = new Uint8Array(tail.reduce((total, part) => total + part.length, head))
  const view = new DataView(bytes.buffer)
  let offset = 0
  for (const [value, size] of fields) {
    if (size === 2) view.setUint16(offset, value, true)
    else view.setUint32(offset, value, true)
    offset += size
  }
  for (const part of tail) {
    bytes.set(part, offset)
    offset += part.length
  }
  return bytes
}

const join = (parts: Uint8Array[]) => record([], ...parts)

export function createZip(entries: ZipEntry[], date: Date): Uint8Array {
  const encoder = new TextEncoder()
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1)
  const day = ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()
  const files: Uint8Array[] = []
  const directory: Uint8Array[] = []
  let offset = 0

  for (const entry of entries) {
    const name = encoder.encode(entry.name)
    const data = encoder.encode(entry.content)
    const shared: Field[] = [
      [20, 2], [0x0800, 2], [0, 2], [time, 2], [day, 2],
      [crc32(data), 4], [data.length, 4], [data.length, 4], [name.length, 2], [0, 2],
    ]
    const file = record([[0x04034b50, 4], ...shared], name, data)
    directory.push(
      record([[0x02014b50, 4], [20, 2], ...shared, [0, 2], [0, 2], [0, 2], [0, 4], [offset, 4]], name),
    )
    files.push(file)
    offset += file.length
  }

  const index = join(directory)
  const end = record([
    [0x06054b50, 4], [0, 2], [0, 2], [entries.length, 2], [entries.length, 2], [index.length, 4], [offset, 4], [0, 2],
  ])
  return join([...files, index, end])
}
