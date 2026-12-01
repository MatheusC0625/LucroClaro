import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { ProductSummary } from '../../services/calculations/ranking'
import { formatCurrency } from '../../services/format/currency'
import { productLabel } from '../../services/format/productMessages'
import type { Cents } from '../../types/money'
import { cardClass } from '../ui/styles'

const GAIN_COLOR = 'var(--chart-main)'
const LOSS_COLOR = 'var(--chart-loss)'

const shorten = (text: string, limit: number) => (text.length > limit ? `${text.slice(0, limit - 1)}…` : text)
const chartLabel = (product: ProductSummary) =>
  product.versionName
    ? `${shorten(product.name, 14)} · ${shorten(product.versionName, 14)}`
    : shorten(product.name, 26)
const formatAxis = (value: number) =>
  new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 }).format(value)

interface ChartRow {
  key: string
  name: string
  fullName: string
  profit: Cents
  lucro: number
}

function ProfitTooltip({ row }: { row: ChartRow | undefined }) {
  if (!row) return null
  const loss = row.profit < 0

  return (
    <div className="max-w-72 rounded-lg border border-slate-200 bg-surface px-3 py-2 text-sm shadow-md">
      <p className="font-semibold">{row.fullName}</p>
      <p className="mt-1 flex items-center gap-2">
        <span
          aria-hidden="true"
          className="h-1 w-3 rounded-full"
          style={{ background: loss ? LOSS_COLOR : GAIN_COLOR }}
        />
        <span className="text-slate-600">{loss ? 'Prejuízo' : 'Lucro'}</span>
        <strong className="ml-auto pl-3">{formatCurrency(Math.abs(row.profit))}</strong>
      </p>
    </div>
  )
}

export function ProfitChart({ products }: { products: ProductSummary[] }) {
  const data: ChartRow[] = products.map((product) => ({
    key: product.key,
    name: chartLabel(product),
    fullName: productLabel(product),
    profit: product.profit,
    lucro: product.profit / 100,
  }))

  return (
    <section className={cardClass}>
      <h2 className="font-semibold">Lucro de cada produto</h2>
      <p className="text-sm text-slate-600">Barras vermelhas, à esquerda do zero, são produtos que perdem dinheiro.</p>
      <div
        role="img"
        aria-label="Gráfico de barras com o lucro de cada produto no período. Os mesmos números estão na tabela abaixo."
        className="mt-3"
        style={{ height: Math.max(200, data.length * 56 + 60) }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" tickFormatter={formatAxis} tick={{ fontSize: 12 }} />
            <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 12 }} />
            <Tooltip
              cursor={{ fill: 'rgba(100, 116, 139, 0.18)', stroke: 'none' }}
              content={({ active, payload }) => (
                <ProfitTooltip row={active ? (payload?.[0]?.payload as ChartRow | undefined) : undefined} />
              )}
            />
            <ReferenceLine x={0} stroke="var(--chart-compare)" />
            <Bar dataKey="lucro" name="Lucro">
              {data.map((row) => (
                <Cell key={row.key} fill={row.lucro < 0 ? LOSS_COLOR : GAIN_COLOR} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
