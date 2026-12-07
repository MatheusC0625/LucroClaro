import { describe, expect, it } from 'vitest'
import { checkInvoice, parseInvoiceXml } from './xml'

const KEY = '35261200000000000000550010000000011000000018'

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<nfeProc xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00">
  <NFe>
    <infNFe Id="NFe${KEY}" versao="4.00">
      <ide><serie>1</serie><nNF>7</nNF><dhEmi>2026-12-06T15:30:00-03:00</dhEmi></ide>
      <emit><CNPJ>00000000000000</CNPJ><xNome>Loja Inventada</xNome></emit>
      <dest><CPF>11144477735</CPF><xNome>Pessoa Inventada</xNome></dest>
      <total><ICMSTot><vNF>32.90</vNF></ICMSTot></total>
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

  it('não reclama quando tudo confere', () => {
    expect(checkInvoice(info, '11144477735', [])).toEqual([])
  })

  it('avisa CPF diferente, nota repetida e falta de autorização', () => {
    expect(checkInvoice({ ...info, authorized: false }, '99999999999', [KEY])).toHaveLength(3)
  })
})
