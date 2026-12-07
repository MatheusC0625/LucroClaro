import { describe, expect, it } from 'vitest'
import { formatCpf } from './ficha'
import { invoiceFileName } from './fileName'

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

describe('formatCpf', () => {
  it('põe pontos e traço no CPF', () => {
    expect(formatCpf('11144477735')).toBe('111.444.777-35')
  })

  it('deixa como veio o que não tem 11 dígitos', () => {
    expect(formatCpf('123')).toBe('123')
    expect(formatCpf('')).toBe('')
  })
})
