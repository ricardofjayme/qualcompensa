import { ArrowDownRight, Scale } from 'lucide-react';
import {
  ComparisonSummary,
  formatBRL,
  formatMeasureTotal,
  formatSmartUnitBRL,
} from '../utils/comparison';

interface VerdictPanelProps {
  summary: ComparisonSummary;
}

export function VerdictPanel({ summary }: VerdictPanelProps) {
  const { category, scale, products, validCount, winner, runnerUp, isAllTied, maxSavingsPct, maxEquivalentDiff } =
    summary;

  const sortedValid = [...products]
    .filter((p) => p.isValid)
    .sort((a, b) => a.pricePerBase - b.pricePerBase);

  const highestPricePerBase =
    sortedValid.length > 0 ? sortedValid[sortedValid.length - 1].pricePerBase : 0;

  return (
    <aside
      aria-label="Veredito da comparação"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-bold tracking-tight text-slate-900">
          Resultado da comparação
        </h2>
        <Scale className="h-4 w-4 text-slate-400" aria-hidden="true" />
      </div>

      {validCount < 2 || !winner ? (
        <div className="mt-4 rounded-lg border border-dashed border-slate-200 bg-slate-50/70 p-4">
          <p className="text-sm leading-relaxed text-slate-600">
            Preencha o <strong>preço</strong> e a <strong>medida</strong> de pelo menos 2
            produtos para calcular qual entrega mais por menos.
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Dica: para embalagens com vários itens (como rolos ou latas), use{' '}
            <span className="font-medium text-slate-700">Qtd. itens</span> ×{' '}
            <span className="font-medium text-slate-700">Medida cada</span>.
          </p>
        </div>
      ) : isAllTied ? (
        <div className="mt-4 space-y-4">
          <div className="rounded-lg bg-slate-100 p-4">
            <p className="text-xs font-medium text-slate-600">Empate técnico</p>
            <p className="mt-1 font-display text-xl font-bold text-slate-900">
              Todas as opções custam o mesmo por {scale.primaryLabel}
            </p>
            <p className="mt-1.5 font-mono text-sm font-semibold tabular-nums text-slate-700">
              {formatSmartUnitBRL(winner.pricePerPrimaryRef)} / {scale.primaryLabel}
            </p>
          </div>
          <p className="text-sm text-slate-600">
            Neste caso, escolha pela qualidade da marca ou pela quantidade total que você realmente
            precisa levar hoje.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-5">
          {/* Primary Winner Highlight */}
          <div className="rounded-lg bg-emerald-50/70 p-4 border border-emerald-200/80">
            <div className="text-xs font-medium text-emerald-800">Melhor custo-benefício</div>
            <div className="mt-1 font-display text-xl font-bold tracking-tight text-slate-900">
              {winner.name}
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="font-mono text-2xl font-bold tabular-nums text-emerald-700">
                {formatSmartUnitBRL(winner.pricePerPrimaryRef)}
              </span>
              <span className="text-xs font-medium text-emerald-800">
                por {scale.primaryLabel}
              </span>
            </div>

            {runnerUp && maxSavingsPct > 0 && (
              <div className="mt-3 border-t border-emerald-200/70 pt-3 text-sm leading-relaxed text-slate-700">
                <div className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                  <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="tabular-nums">
                    {maxSavingsPct.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% mais
                    barato
                  </span>
                </div>{' '}
                que <span className="font-medium text-slate-900">{runnerUp.name}</span>.
                {maxEquivalentDiff > 0.005 && (
                  <p className="mt-1 text-xs text-slate-600">
                    Para levar os mesmos{' '}
                    <span className="font-mono font-medium tabular-nums text-slate-800">
                      {formatMeasureTotal(winner.totalInBase, category.id)}
                    </span>
                    , você economiza{' '}
                    <span className="font-mono font-semibold tabular-nums text-emerald-800">
                      {formatBRL(maxEquivalentDiff)}
                    </span>
                    .
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Relative Bar Comparison */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500">
              Custo proporcional por {scale.primaryLabel}
            </h3>
            <ul className="mt-3 space-y-3">
              {sortedValid.map((item) => {
                const ratio =
                  highestPricePerBase > 0 ? (item.pricePerBase / highestPricePerBase) * 100 : 100;
                return (
                  <li key={item.id}>
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span
                        className={`truncate ${
                          item.isWinner ? 'font-semibold text-slate-900' : 'text-slate-600'
                        }`}
                      >
                        {item.name}
                      </span>
                      <span className="shrink-0 font-mono tabular-nums text-slate-800">
                        {formatSmartUnitBRL(item.pricePerPrimaryRef)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${
                          item.isWinner ? 'bg-emerald-600' : 'bg-slate-400'
                        }`}
                        style={{ width: `${Math.max(8, Math.min(100, ratio))}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Equalized Quantity Table */}
          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-xs font-semibold text-slate-500">
              Equivalência na quantidade do vencedor (
              <span className="font-mono tabular-nums text-slate-700">
                {formatMeasureTotal(winner.totalInBase, category.id)}
              </span>
              )
            </h3>
            <div className="mt-2.5 divide-y divide-slate-100 text-sm">
              {sortedValid.map((item) => {
                const eqCost = item.equivalentCostAtWinnerQty ?? item.priceNum;
                const diff = eqCost - winner.priceNum;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-2"
                  >
                    <span
                      className={`truncate ${
                        item.isWinner ? 'font-semibold text-slate-900' : 'text-slate-600'
                      }`}
                    >
                      {item.name}
                    </span>
                    <div className="shrink-0 text-right font-mono tabular-nums">
                      <span
                        className={
                          item.isWinner ? 'font-semibold text-emerald-700' : 'text-slate-800'
                        }
                      >
                        {formatBRL(eqCost)}
                      </span>
                      {!item.isWinner && diff > 0.005 && (
                        <span className="ml-2 text-xs text-rose-700">
                          +{formatBRL(diff)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
