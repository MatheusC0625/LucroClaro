export interface FichaItem {
  product: string
  name: string
  quantity: string
  unit: string
  subtotal: string
}

export interface FichaOrder {
  id: string
  shipBy: string
  name: string
  cpf: string
  address: string
  street: string
  number: string
  complement: string
  district: string
  city: string
  state: string
  cep: string
  phone?: string
  carrier?: string
  freight: string
  total: string
  items: FichaItem[]
}

const REQUIRED = [
  'ID do pedido',
  'Nome do Produto',
  'Quantidade',
  'Nome do destinatário',
  'CPF do Comprador',
  'Endereço de entrega',
  'CEP',
]

const STATES: Record<string, string> = {
  acre: 'AC', alagoas: 'AL', amapa: 'AP', amazonas: 'AM', bahia: 'BA', ceara: 'CE',
  'distrito federal': 'DF', 'espirito santo': 'ES', goias: 'GO', maranhao: 'MA', 'mato grosso': 'MT',
  'mato grosso do sul': 'MS', 'minas gerais': 'MG', para: 'PA', paraiba: 'PB', parana: 'PR',
  pernambuco: 'PE', piaui: 'PI', 'rio de janeiro': 'RJ', 'rio grande do norte': 'RN',
  'rio grande do sul': 'RS', rondonia: 'RO', roraima: 'RR', 'santa catarina': 'SC', 'sao paulo': 'SP',
  sergipe: 'SE', tocantins: 'TO',
}

const plain = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

const digits = (text: string) => text.replace(/\D/g, '')

function toText(value: unknown): string {
  if (value instanceof Date) {
    const pad = (part: number) => String(part).padStart(2, '0')
    return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())} ${pad(value.getHours())}:${pad(value.getMinutes())}`
  }
  return value === null || value === undefined ? '' : String(value).trim()
}

function money(text: string): string {
  const number = Number(text.replace(',', '.'))
  return text !== '' && Number.isFinite(number) ? number.toFixed(2).replace('.', ',') : ''
}

export function stateCode(state: string): string {
  return STATES[plain(state)] ?? (state.length === 2 ? state.toUpperCase() : state)
}

export function splitAddress(full: string, district: string) {
  const parts = full.split(',').map((part) => part.trim())
  if (parts.length < 5) return null

  const size = parts.length
  const complement = parts.slice(2, size - 3).filter((part) => part !== '' && plain(part) !== plain(district))
  return {
    street: parts[0],
    number: parts[1],
    complement: complement.join(', '),
    city: parts[size - 3],
    state: parts[size - 2],
  }
}

const toCents = (value: string) => Math.round(Number(value.replace(',', '.')) * 100)

export function orderSubtotalCents(order: FichaOrder): number | null {
  let sum = 0
  for (const item of order.items) {
    if (item.subtotal) sum += toCents(item.subtotal)
    else if (item.unit && Number(item.quantity) > 0) sum += toCents(item.unit) * Number(item.quantity)
    else return null
  }
  return order.items.length > 0 ? sum : null
}

export function formatCpf(document: string): string {
  return document.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4')
}

export function formatShipBy(raw: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{2}:\d{2}))?/.exec(raw)
  if (!match) return raw
  const [, year, month, day, time] = match
  return `${day}/${month}/${year}${time ? ` às ${time}` : ''}`
}

export function buildFicha(headers: string[], rows: unknown[][]): FichaOrder[] {
  const titles = headers.map((title) => title.trim())
  const missing = REQUIRED.filter((name) => !titles.includes(name))
  if (missing.length > 0) {
    throw new Error(`Este não parece o relatório de Pedidos. Faltam as colunas: ${missing.join(', ')}.`)
  }

  const column = (name: string) => titles.indexOf(name)
  const filledColumn = (name: string) =>
    titles.findIndex((title, index) => title === name && rows.some((row) => toText(row[index]) !== ''))
  const cityColumn = filledColumn('Cidade')
  const read = (row: unknown[], index: number) => (index < 0 ? '' : toText(row[index]))

  const orders = new Map<string, FichaOrder>()
  for (const row of rows) {
    const id = read(row, column('ID do pedido'))
    if (id === '' || plain(read(row, column('Status do pedido'))).includes('cancel')) continue

    let order = orders.get(id)
    if (!order) {
      const address = read(row, column('Endereço de entrega'))
      const district = read(row, column('Bairro'))
      const parts = splitAddress(address, district)
      order = {
        id,
        shipBy: read(row, column('Data prevista de envio')),
        name: read(row, column('Nome do destinatário')),
        cpf: digits(read(row, column('CPF do Comprador'))),
        address,
        street: parts?.street ?? '',
        number: parts?.number ?? '',
        complement: parts?.complement ?? '',
        district,
        city: parts?.city || read(row, cityColumn),
        state: stateCode(parts?.state || read(row, column('UF'))),
        cep: digits(read(row, column('CEP'))),
        phone: read(row, column('Telefone')),
        carrier: read(row, column('Opção de envio')),
        freight: money(read(row, column('Taxa de envio pagas pelo comprador'))),
        total: money(read(row, column('Valor Total'))),
        items: [],
      }
      orders.set(id, order)
    }

    const variation = read(row, column('Nome da variação'))
    const name = read(row, column('Nome do Produto'))
    order.items.push({
      product: variation ? `${name} - ${variation}` : name,
      name,
      quantity: read(row, column('Quantidade')),
      unit: money(read(row, column('Preço acordado'))),
      subtotal: money(read(row, column('Subtotal do produto'))),
    })
  }

  return [...orders.values()].sort((a, b) => a.shipBy.localeCompare(b.shipBy))
}
