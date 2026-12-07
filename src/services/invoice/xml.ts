import type { InvoiceInfo } from '../../types/invoice'
import { orderSubtotalCents, type FichaOrder } from './ficha'

export type XmlResult = { ok: true; info: InvoiceInfo } | { ok: false; error: string }

function block(xml: string, tag: string): string {
  return new RegExp(`<(?:\\w+:)?${tag}\\b[^>]*>([\\s\\S]*?)</(?:\\w+:)?${tag}>`).exec(xml)?.[1] ?? ''
}

const text = (xml: string, tag: string) => block(xml, tag).trim()

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }

const decode = (value: string) =>
  value.replace(/&(#x?[0-9a-f]+|\w+);/gi, (whole, code: string) => {
    if (!code.startsWith('#')) return ENTITIES[code] ?? whole
    const hex = code[1].toLowerCase() === 'x'
    return String.fromCodePoint(parseInt(code.slice(hex ? 2 : 1), hex ? 16 : 10))
  })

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
      authorized: ['100', '150'].includes(text(protocol, 'cStat')),
      recipientDocument: text(recipient, 'CPF') || text(recipient, 'CNPJ'),
      recipientName: decode(text(recipient, 'xNome')),
      productsTotal: text(block(xml, 'ICMSTot'), 'vProd').replace('.', ','),
      total: text(block(xml, 'ICMSTot'), 'vNF').replace('.', ','),
    },
  }
}

const NAME_LIMIT = 60

const plainName = (name: string) =>
  name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

function sameName(onInvoice: string, onOrder: string): boolean {
  const invoice = plainName(onInvoice)
  const order = plainName(onOrder)
  if (invoice === order) return true
  return onOrder.length > NAME_LIMIT && invoice.length >= NAME_LIMIT - 10 && order.startsWith(invoice)
}

const money = (cents: number) => `R$ ${(cents / 100).toFixed(2).replace('.', ',')}`

export interface InvoiceCheck {
  errors: string[]
  warnings: string[]
}

export function checkInvoice(info: InvoiceInfo, order: FichaOrder, usedKeys: string[]): InvoiceCheck {
  const errors: string[] = []
  const warnings: string[] = []

  if (order.name) {
    if (!info.recipientName) {
      errors.push('A nota não traz o nome do destinatário.')
    } else if (!sameName(info.recipientName, order.name)) {
      errors.push(`O nome na nota é “${info.recipientName}”, mas o do pedido é “${order.name}”.`)
    }
  }

  if (info.recipientDocument && order.cpf && info.recipientDocument !== order.cpf) {
    errors.push('O CPF da nota é diferente do CPF deste pedido.')
  }

  const expected = orderSubtotalCents(order)
  if (expected !== null) {
    const found = info.productsTotal ? Math.round(Number(info.productsTotal.replace(',', '.')) * 100) : null
    if (found === null) {
      errors.push('A nota não traz o valor dos produtos.')
    } else if (found !== expected) {
      errors.push(`Os produtos somam ${money(found)} na nota, mas o subtotal do pedido é ${money(expected)}.`)
    }
  }

  if (usedKeys.includes(info.accessKey)) {
    errors.push('Esta mesma nota já está guardada em outro pedido.')
  }
  if (!info.authorized) {
    warnings.push('O arquivo não traz o protocolo de autorização da SEFAZ.')
  }

  return { errors, warnings }
}
