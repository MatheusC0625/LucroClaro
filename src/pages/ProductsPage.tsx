import { useSearchParams } from 'react-router-dom'
import { ExtraCostsTab } from '../components/products/ExtraCostsTab'
import { FeesTab } from '../components/products/FeesTab'
import { ProductsTab } from '../components/products/ProductsTab'
import { Tabs } from '../components/ui/Tabs'
import { useCostSettings } from '../hooks/useCostSettings'
import { PageHeader } from '../components/ui/PageHeader'

export function ProductsPage() {
  const { data, notice, saveProduct, saveExtraCost, deleteExtraCost, saveFee, deleteFee } =
    useCostSettings()
  const [params, setParams] = useSearchParams()

  return (
    <section>
      <PageHeader eyebrow="Sua loja" title="Produtos e custos">
        Quanto mais certos estes números, mais verdadeiro é o seu lucro.
      </PageHeader>

      <p role="status" className="mt-3 h-6 text-sm font-medium text-brand-700">
        {notice}
      </p>

      {data ? (
        <Tabs
          label="Custos e taxas"
          activeId={params.get('aba') ?? 'produtos'}
          onChange={(aba) => setParams({ aba }, { replace: true })}
          tabs={[
            {
              id: 'produtos',
              label:
                data.unregistered.length > 0
                  ? `Produtos (${data.unregistered.length} sem custo)`
                  : 'Produtos',
              content: (
                <ProductsTab
                  products={data.products}
                  unregistered={data.unregistered}
                  orders={data.orders}
                  context={{
                    products: data.products,
                    extraCosts: data.extraCosts,
                    feeSettings: data.feeSettings,
                  }}
                  onSave={saveProduct}
                />
              ),
            },
            {
              id: 'extras',
              label: 'Custos extras',
              content: (
                <ExtraCostsTab
                  extraCosts={data.extraCosts}
                  onSave={saveExtraCost}
                  onDelete={deleteExtraCost}
                />
              ),
            },
            {
              id: 'taxas',
              label: 'Taxas',
              content: (
                <FeesTab
                  feeSettings={data.feeSettings}
                  onSave={saveFee}
                  onDelete={deleteFee}
                />
              ),
            },
          ]}
        />
      ) : (
        <p className="text-slate-600">Carregando...</p>
      )}
    </section>
  )
}
