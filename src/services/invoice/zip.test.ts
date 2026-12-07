import * as XLSX from 'xlsx'
import { describe, expect, it } from 'vitest'
import { crc32, createZip } from './zip'

describe('createZip', () => {
  it('calcula a conferência padrão dos arquivos zip', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926)
  })

  it('guarda os arquivos na ordem recebida, com o conteúdo intacto', () => {
    const zip = createZip(
      [
        { name: '01-Primeira.xml', content: '<a>ação</a>' },
        { name: '02-Segunda.xml', content: '<b/>' },
      ],
      new Date(2026, 11, 6, 15, 30),
    )
    const read = XLSX.CFB.read(zip, { type: 'array' }) as { FileIndex: { content: Uint8Array }[]; FullPaths: string[] }
    const files = read.FileIndex.map((file, index) => ({ path: read.FullPaths[index], content: file.content })).filter(
      (file) => file.path.endsWith('.xml'),
    )

    expect(files.map((file) => file.path.split('/').pop())).toEqual(['01-Primeira.xml', '02-Segunda.xml'])
    expect(new TextDecoder().decode(new Uint8Array(files[0].content))).toBe('<a>ação</a>')
  })
})
