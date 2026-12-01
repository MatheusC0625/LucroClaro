import { useState, type FormEvent } from 'react'
import type { CostContext } from '../../services/calculations/profit'
import { countSalesByVersion, findSoldPrices, type VersionSales } from '../../services/calculations/versions'
import { formatCurrency, parseCurrencyInput } from '../../services/format/currency'
import { formatCentsAsInput } from '../../services/format/input'
import type { Order } from '../../types/order'
import type { Product, ProductVersion } from '../../types/product'
import { MoneyInput, NameInput } from '../ui/fields'
import { UnitEstimateText } from './UnitEstimateText'
import { dangerButtonClass, inputClass, labelClass, primaryButtonClass, secondaryButtonClass } from '../ui/styles'

interface VersionEditorProps {
  sku: string
  name: string
  product?: Product
  orders: Order[]
  context: CostContext
  onSave: (product: Product) => void
}

function describeSales(sales: VersionSales | undefined): string {
  if (!sales) return 'Nenhuma venda caiu nesta versão.'
  const units = `${sales.units} ${sales.units === 1 ? 'vendido' : 'vendidos'}`
  return sales.lowestPrice === sales.highestPrice
    ? `${units} por ${formatCurrency(sales.lowestPrice)}.`
    : `${units}, de ${formatCurrency(sales.lowestPrice)} a ${formatCurrency(sales.highestPrice)}.`
}

export function VersionEditor({ sku, name, product, orders, context, onSave }: VersionEditorProps) {
  const [versionName, setVersionName] = useState('')
  const [salePrice, setSalePrice] = useState('')
  const [unitCost, setUnitCost] = useState('')
  const [error, setError] = useState<string | null>(null)

  const base: Product = product ?? { sku, name, unitCost: 0 }
  const versions = base.versions ?? []
  const soldPrices = findSoldPrices(orders, sku)
  const sales = countSalesByVersion(orders, base)

  function saveVersions(next: ProductVersion[]) {
    onSave({ ...base, versions: next })
  }

  function change(id: string, changes: Partial<ProductVersion>) {
    saveVersions(versions.map((version) => (version.id === id ? { ...version, ...changes } : version)))
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const price = parseCurrencyInput(salePrice)
    const cost = parseCurrencyInput(unitCost)

    if (!versionName.trim()) {
      setError('Dê um nome à versão, como "Com botons".')
    } else if (price === null || price === 0) {
      setError('Digite o valor de venda, como 51,72.')
    } else if (cost === null) {
      setError('Digite o valor de compra, como 12,50.')
    } else {
      const version = { id: crypto.randomUUID(), name: versionName.trim(), salePrice: price, unitCost: cost }
      onSave({ ...base, unitCost: product ? base.unitCost : cost, versions: [...versions, version] })
      setVersionName('')
      setSalePrice('')
      setUnitCost('')
      setError(null)
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
      <p className="text-sm text-slate-700">
        Cadastre cada versão deste produto, como "Com botons" e "Sem botons". Cada venda vai para a versão com o preço de
        venda mais próximo.
      </p>

      {soldPrices.length > 0 && (
        <div>
          <p className="text-sm font-medium text-slate-700">Preços já vendidos (clique para usar):</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {soldPrices.map((sold) => (
              <button
                key={sold.price}
                type="button"
                className={secondaryButtonClass}
                onClick={() => setSalePrice(formatCentsAsInput(sold.price))}
              >
                {formatCurrency(sold.price)} · {sold.units}x
              </button>
            ))}
          </div>
        </div>
      )}

      {versions.length > 0 && (
        <ul className="flex flex-col gap-3">
          {versions.map((version) => (
            <li key={version.id} className="rounded-lg border border-slate-200 bg-surface p-3">
              <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                <div className="sm:col-span-3">
                  <NameInput
                    id={`versao-nome-${version.id}`}
                    label="Versão"
                    value={version.name}
                    onCommit={(next) => change(version.id, { name: next })}
                  />
                </div>
                <MoneyInput
                  id={`versao-preco-${version.id}`}
                  label="Valor de venda"
                  value={version.salePrice}
                  onCommit={(next) => change(version.id, { salePrice: next })}
                />
                <MoneyInput
                  id={`versao-custo-${version.id}`}
                  label="Valor de compra"
                  value={version.unitCost}
                  onCommit={(next) => change(version.id, { unitCost: next })}
                />
                <button
                  type="button"
                  className={dangerButtonClass}
                  onClick={() => {
                    if (window.confirm(`Remover a versão "${version.name}"?`)) {
                      saveVersions(versions.filter((other) => other.id !== version.id))
                    }
                  }}
                >
                  Remover
                </button>
              </div>
              <p className="mt-2 text-sm text-slate-600">{describeSales(sales.get(version.id))}</p>
              <UnitEstimateText
                orders={orders}
                context={context}
                sku={sku}
                salePrice={version.salePrice}
                unitCost={version.unitCost}
              />
            </li>
          ))}
        </ul>
      )}

      {versions.length === 1 && (
        <p role="status" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          Com uma versão só, todas as vendas vão para ela. Cadastre as outras também.
        </p>
      )}

      <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div className="sm:col-span-3">
          <label htmlFor={`nova-versao-nome-${sku}`} className={labelClass}>
            Nome da versão
          </label>
          <input
            id={`nova-versao-nome-${sku}`}
            className={inputClass}
            placeholder="Com botons"
            value={versionName}
            onChange={(event) => setVersionName(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor={`nova-versao-preco-${sku}`} className={labelClass}>
            Valor de venda
          </label>
          <input
            id={`nova-versao-preco-${sku}`}
            className={inputClass}
            inputMode="decimal"
            placeholder="51,72"
            value={salePrice}
            onChange={(event) => setSalePrice(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor={`nova-versao-custo-${sku}`} className={labelClass}>
            Valor de compra
          </label>
          <input
            id={`nova-versao-custo-${sku}`}
            className={inputClass}
            inputMode="decimal"
            placeholder="12,50"
            value={unitCost}
            onChange={(event) => setUnitCost(event.target.value)}
          />
        </div>
        <button type="submit" className={primaryButtonClass}>
          Adicionar versão
        </button>
        {error && (
          <p role="alert" className="text-sm text-red-700 sm:col-span-3">
            {error}
          </p>
        )}
      </form>
    </div>
  )
}
