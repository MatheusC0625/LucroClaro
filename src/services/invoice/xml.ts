import type { InvoiceInfo } from '../../types/invoice'

export type XmlResult = { ok: true; info: InvoiceInfo } | { ok: false; error: string }

function block(xml: string, tag: string): string {
  return new RegExp(`<(?:\\w+:)?${tag}\\b[^>]*>([\\s\\S]*?)</(?:\\w+:)?${tag}>`).exec(xml)?.[1] ?? ''
}

const text = (xml: string, tag: string) => block(xml, tag).trim()

export function parseInvoiceXml(xml: string): XmlResult {
  const accessKey = /<(?:\w+:)?infNFe\b[^>]*\bId="NFe(\d{44})"/.exec(xml)?.[1]
  if (!accessKey) {
    return { ok: false, error: 'Este arquivo não parece o XML de uma NF-e.' }
  }

  const identification = block(xml, 'ide')
  const recipient = block(xml, 'dest')
  const protocol = block(xml, 'infProt')

  return {
    ok: true,
    info: {
      accessKey,
      number: text(identification, 'nNF'),
      series: text(identification, 'serie'),
      issuedOn: (text(identification, 'dhEmi') || text(identification, 'dEmi')).slice(0, 10),
      protocol: text(protocol, 'nProt'),
      authorized: text(protocol, 'cStat') === '100',
      recipientDocument: text(recipient, 'CPF') || text(recipient, 'CNPJ'),
      total: text(block(xml, 'ICMSTot'), 'vNF').replace('.', ','),
    },
  }
}

export function checkInvoice(info: InvoiceInfo, orderDocument: string, usedKeys: string[]): string[] {
  const problems: string[] = []
  if (info.recipientDocument && orderDocument && info.recipientDocument !== orderDocument) {
    problems.push('O CPF da nota é diferente do CPF deste pedido.')
  }
  if (usedKeys.includes(info.accessKey)) {
    problems.push('Esta mesma nota já está guardada em outro pedido.')
  }
  if (!info.authorized) {
    problems.push('O arquivo não traz o protocolo de autorização da SEFAZ.')
  }
  return problems
}
