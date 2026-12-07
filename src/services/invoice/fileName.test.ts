import { describe, expect, it } from 'vitest'
import { formatCpf } from './ficha'
import { invoiceFileName, numberedFileName } from './fileName'

describe('invoiceFileName', () => {
  it('junta o nome do destinatário sem espaços', () => {
    expect(invoiceFileName('Pessoa Inventada de Souza dos Exemplos', '1')).toBe('PessoaInventadadeSouzadosExemplos.xml')
  })

  it('padroniza maiúsculas e tira acentos e símbolos', () => {
    expect(invoiceFileName("  JOÃO  D'EXEMPLO DA SILVA ", '1')).toBe('JoaoDExemplodaSilva.xml')
    expect(invoiceFileName('maria exemplo', '1')).toBe('MariaExemplo.xml')
  })

  it('usa a chave da nota quando não há nome', () => {
    expect(invoiceFileName('', '123')).toBe('123-nfe.xml')
  })
})

describe('numberedFileName', () => {
  it('numera para a pasta ficar na ordem da ficha', () => {
    expect(numberedFileName(3, 25, 'PessoaExemplo.xml')).toBe('03-PessoaExemplo.xml')
    expect(numberedFileName(7, 120, 'PessoaExemplo.xml')).toBe('007-PessoaExemplo.xml')
  })
})

describe('formatCpf', () => {
  it('põe pontos e traço no CPF', () => {
    expect(formatCpf('11144477735')).toBe('111.444.777-35')
  })

  it('deixa como veio o que não tem 11 dígitos', () => {
    expect(formatCpf('123')).toBe('123')
    expect(formatCpf('')).toBe('')
  })
})
