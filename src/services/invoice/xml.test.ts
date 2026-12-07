import { describe, expect, it } from 'vitest'
import type { FichaOrder } from './ficha'
import { checkInvoice, parseInvoiceXml } from './xml'

const KEY = '35261200000000000000550010000000011000000018'

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<nfeProc xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00">
  <NFe>
    <infNFe Id="NFe${KEY}" versao="4.00">
      <ide><serie>1</serie><nNF>7</nNF><dhEmi>2026-12-06T15:30:00-03:00</dhEmi></ide>
      <emit><CNPJ>00000000000000</CNPJ><xNome>Loja Inventada</xNome></emit>
      <dest><CPF>11144477735</CPF><xNome>Pessoa Inventada</xNome></dest>
      <total><ICMSTot><vProd>32.90</vProd><vNF>32.90</vNF></ICMSTot></total>
    </infNFe>
  </NFe>
  <protNFe><infProt><nProt>135260000000001</nProt><cStat>100</cStat></infProt></protNFe>
</nfeProc>`

describe('parseInvoiceXml', () => {
  it('lê chave, número, data, protocolo e destinatário', () => {
    expect(parseInvoiceXml(xml)).toEqual({
      ok: true,
      info: {
        accessKey: KEY,
        number: '7',
        series: '1',
        issuedOn: '2026-12-06',
        protocol: '135260000000001',
        authorized: true,
        recipientDocument: '11144477735',
        recipientName: 'Pessoa Inventada',
        productsTotal: '32,90',
        total: '32,90',
      },
    })
  })

  it('recusa arquivo que não é NF-e', () => {
    expect(parseInvoiceXml('<outro></outro>').ok).toBe(false)
    expect(parseInvoiceXml('texto qualquer').ok).toBe(false)
  })

  it('marca como não autorizada quando falta o protocolo', () => {
    const result = parseInvoiceXml(xml.replace(/<protNFe>[\s\S]*<\/protNFe>/, ''))
    expect(result).toMatchObject({ ok: true, info: { authorized: false, protocol: '' } })
  })
})

describe('checkInvoice', () => {
  const info = (parseInvoiceXml(xml) as Extract<ReturnType<typeof parseInvoiceXml>, { ok: true }>).info
  const item = { product: 'Chinelo', name: 'Chinelo', quantity: '1', unit: '32,90', subtotal: '32,90' }
  const order: FichaOrder = {
    id: 'EXEMPLO', shipBy: '', name: 'Pessoa Inventada', cpf: '11144477735', address: '', street: '', number: '',
    complement: '', district: '', city: '', state: '', cep: '', freight: '', total: '', items: [item],
  }

  it('aceita quando tudo confere, mesmo com acento e maiúsculas diferentes', () => {
    expect(checkInvoice(info, order, [])).toEqual({ errors: [], warnings: [] })
    expect(checkInvoice({ ...info, recipientName: 'PESSOA  INVENTADA' }, { ...order, name: 'Péssoa Inventada' }, []).errors).toEqual([])
  })

  it('recusa nome diferente ou ausente', () => {
    expect(checkInvoice(info, { ...order, name: 'Outra Pessoa' }, []).errors).toEqual([
      'O nome na nota é “Pessoa Inventada”, mas o do pedido é “Outra Pessoa”.',
    ])
    expect(checkInvoice({ ...info, recipientName: '' }, order, []).errors).toHaveLength(1)
  })

  it('recusa valor dos produtos diferente do subtotal', () => {
    expect(checkInvoice(info, { ...order, items: [item, item] }, []).errors).toEqual([
      'Os produtos somam R$ 32,90 na nota, mas o subtotal do pedido é R$ 65,80.',
    ])
  })

  it('calcula o subtotal pelo preço quando a coluna vem vazia', () => {
    const items = [{ ...item, subtotal: '', quantity: '2', unit: '16,45' }]
    expect(checkInvoice(info, { ...order, items }, []).errors).toEqual([])
  })

  it('recusa CPF diferente e nota repetida', () => {
    expect(checkInvoice(info, { ...order, cpf: '99999999999' }, [KEY]).errors).toHaveLength(2)
  })

  it('só avisa quando falta a autorização', () => {
    const result = checkInvoice({ ...info, authorized: false }, order, [])
    expect(result.errors).toEqual([])
    expect(result.warnings).toHaveLength(1)
  })

  it('aceita nome longo cortado pelo limite da nota', () => {
    const long = 'Pessoa Inventada Com Um Nome Muito Comprido Para Caber Na Nota Fiscal'
    expect(checkInvoice({ ...info, recipientName: long.slice(0, 60) }, { ...order, name: long }, []).errors).toEqual([])
  })

  it('entende caracteres especiais escritos no XML', () => {
    const result = parseInvoiceXml(xml.replace('Pessoa Inventada</xNome></dest>', 'Ana D&apos;Exemplo &amp; Cia</xNome></dest>'))
    expect(result).toMatchObject({ ok: true, info: { recipientName: "Ana D'Exemplo & Cia" } })
  })
})
