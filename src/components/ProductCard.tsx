import { CheckCircle2, Trash2 } from 'lucide-react';
import {
  CategoryConfig,
  EvaluatedProduct,
  ProductInput,
  ReferenceScale,
  UnitId,
  formatMeasureTotal,
  formatSmartUnitBRL,
} from '../utils/comparison';

interface ProductCardProps {
  index: number;
  input: ProductInput;
  evaluated: EvaluatedProduct;
  category: CategoryConfig;
  scale: ReferenceScale;
  canRemove: boolean;
  onChange: (id: string, patch: Partial<ProductInput>) => void;
  onRemove: (id: string) => void;
}

export function ProductCard({
  index,
  input,
  evaluated,
  category,
  scale,
  canRemove,
  onChange,
  onRemove,
}: ProductCardProps) {
  const isWinner = evaluated.isWinner;

  return (
    <section
      aria-label={evaluated.name}
      className={`rounded-xl border p-5 transition-colors duration-150 ${
        isWinner
          ? 'border-emerald-500 bg-emerald-50/35 ring-1 ring-emerald-500/20'
          : 'border-slate-200 bg-white'
      }`}
    >
      {/* Card Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-mono tabular-nums">Opção {index + 1}</span>
            {evaluated.isValid && evaluated.rank !== null && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    isWinner ? 'font-semibold text-emerald-700' : 'text-slate-600'
                  }
                >
                  {evaluated.isTiedWinner
                    ? 'Empate em 1º'
                    : isWinner
                      ? '1º lugar'
                      : `${evaluated.rank}º lugar`}
                </span>
              </>
            )}
          </div>
          <input
            type="text"
            value={input.name}
            onChange={(e) => onChange(input.id, { name: e.target.value })}
            placeholder={`Nome da opção ${index + 1} (ex: ${category.itemLabelPlaceholder})`}
            aria-label={`Nome da opção ${index + 1}`}
            className="mt-1 w-full rounded-lg border border-transparent bg-transparent px-0 py-1 font-display text-lg font-semibold text-slate-900 placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:text-slate-400 focus:border-slate-300 focus:bg-white focus:px-2.5 focus:outline-none"
          />
        </div>

        {canRemove && (
          <button
            type="button"
            onClick={() => onRemove(input.id)}
            title="Remover opção"
            aria-label={`Remover ${evaluated.name}`}
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Numeric Inputs */}
      <div className="mt-4 space-y-4">
        {/* Price */}
        <div>
          <label
            htmlFor={`price-${input.id}`}
            className="block text-sm font-medium text-slate-700"
          >
            Preço pago na embalagem
          </label>
          <div className="relative mt-1.5">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 font-mono text-sm font-medium text-slate-500"
            >
              R$
            </span>
            <input
              id={`price-${input.id}`}
              type="text"
              inputMode="decimal"
              value={input.price}
              onChange={(e) => onChange(input.id, { price: e.target.value })}
              placeholder="0,00"
              className="min-h-[44px] w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-3.5 pl-10 font-mono text-lg font-semibold tabular-nums text-slate-900 placeholder:text-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none"
            />
          </div>
        </div>

        {/* Pack Quantity x Measure per Item + Unit */}
        <div className="grid grid-cols-12 gap-2.5">
          <div className="col-span-4">
            <label
              htmlFor={`pack-${input.id}`}
              className="block truncate text-xs font-medium text-slate-600"
              title="Quantidade de itens no pacote (use 1 se for embalagem única)"
            >
              Qtd. itens
            </label>
            <input
              id={`pack-${input.id}`}
              type="text"
              inputMode="decimal"
              value={input.packCount}
              onChange={(e) => onChange(input.id, { packCount: e.target.value })}
              placeholder="1"
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-base font-medium tabular-nums text-slate-900 placeholder:text-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none"
            />
          </div>

          <div className="col-span-5">
            <label
              htmlFor={`measure-${input.id}`}
              className="block truncate text-xs font-medium text-slate-600"
            >
              Medida cada
            </label>
            <input
              id={`measure-${input.id}`}
              type="text"
              inputMode="decimal"
              value={input.measurePerItem}
              onChange={(e) => onChange(input.id, { measurePerItem: e.target.value })}
              placeholder="0"
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-base font-medium tabular-nums text-slate-900 placeholder:text-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none"
            />
          </div>

          <div className="col-span-3">
            <label
              htmlFor={`unit-${input.id}`}
              className="block truncate text-xs font-medium text-slate-600"
            >
              Unidade
            </label>
            <select
              id={`unit-${input.id}`}
              value={input.unit}
              onChange={(e) => onChange(input.id, { unit: e.target.value as UnitId })}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none"
            >
              {category.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Live Calculation Footer */}
      <div className="mt-5 border-t border-slate-200/80 pt-4">
        {evaluated.isValid ? (
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="text-xs text-slate-500">
                Total:{' '}
                <span className="font-mono font-medium tabular-nums text-slate-700">
                  {formatMeasureTotal(evaluated.totalInBase, category.id)}
                </span>
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="font-mono text-2xl font-bold tabular-nums tracking-tight text-slate-900">
                  {formatSmartUnitBRL(evaluated.pricePerPrimaryRef)}
                </span>
                <span className="text-xs font-medium text-slate-500">
                  / {scale.primaryLabel}
                </span>
              </div>
              {scale.secondaryFactor !== scale.primaryFactor && (
                <div className="mt-0.5 font-mono text-xs tabular-nums text-slate-500">
                  {formatSmartUnitBRL(evaluated.pricePerSecondaryRef)} / {scale.secondaryLabel}
                </div>
              )}
            </div>

            <div className="text-right">
              {isWinner ? (
                <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="whitespace-nowrap">
                    {evaluated.isTiedWinner ? 'Mesmo custo' : 'Mais vantajoso'}
                  </span>
                </div>
              ) : evaluated.moreExpensivePct !== null && evaluated.moreExpensivePct > 0 ? (
                <div className="text-sm font-medium tabular-nums text-rose-700">
                  +{evaluated.moreExpensivePct.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% mais caro
                </div>
              ) : null}
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-400">
            Informe preço e medida válidos para ver o valor por {scale.primaryLabel}.
          </p>
        )}
      </div>
    </section>
  );
}
