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

export function ProfitChart({ products }: { products: ProductSummary[] }) {
  const data = products.map((product) => ({
    key: product.key,
    name: chartLabel(product),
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
            <Tooltip formatter={(value) => formatCurrency(Math.round(Number(value) * 100))} />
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
