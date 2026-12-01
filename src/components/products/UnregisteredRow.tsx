import { useState, type FormEvent } from 'react'
import type { UnregisteredProduct } from '../../services/calculations/catalog'
import { parseCurrencyInput } from '../../services/format/currency'
import type { Product } from '../../types/product'
import { inputClass, labelClass, primaryButtonClass } from '../ui/styles'

interface UnregisteredRowProps {
  item: UnregisteredProduct
  onSave: (product: Product) => void
}

export function UnregisteredRow({ item, onSave }: UnregisteredRowProps) {
  const [cost, setCost] = useState('')
  const [sale, setSale] = useState('')
  const [error, setError] = useState(false)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const cents = parseCurrencyInput(cost)
    const saleCents = sale.trim() === '' ? undefined : parseCurrencyInput(sale)
    if (cents === null || saleCents === null) {
      setError(true)
      return
    }
    onSave({ sku: item.sku, name: item.name, unitCost: cents, salePrice: saleCents })
  }

  return (
    <li>
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 rounded-xl bg-amber-50 p-4"
      >
        <div>
          <p className="font-medium">{item.name}</p>
          <p className="text-sm text-slate-600">
            Código {item.sku} · {item.saleCount} {item.saleCount === 1 ? 'venda' : 'vendas'}
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
          <div>
            <label htmlFor={`custo-novo-${item.sku}`} className={labelClass}>
              Valor de compra
            </label>
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="text-slate-600">
                R$
              </span>
              <input
                id={`custo-novo-${item.sku}`}
                className={inputClass}
                inputMode="decimal"
                value={cost}
                aria-invalid={error}
                onChange={(event) => {
                  setCost(event.target.value)
                  setError(false)
                }}
              />
            </div>
            {error && <p className="mt-1 text-sm text-red-700">Digite valores como 12,50.</p>}
          </div>
          <div>
            <label htmlFor={`venda-novo-${item.sku}`} className={labelClass}>
              Valor de venda (opcional)
            </label>
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="text-slate-600">
                R$
              </span>
              <input
                id={`venda-novo-${item.sku}`}
                className={inputClass}
                inputMode="decimal"
                value={sale}
                onChange={(event) => {
                  setSale(event.target.value)
                  setError(false)
                }}
              />
            </div>
          </div>
          <button type="submit" className={`${primaryButtonClass} sm:mt-6`}>
            Salvar
          </button>
        </div>
      </form>
    </li>
  )
}
