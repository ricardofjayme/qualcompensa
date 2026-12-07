import { Plus, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ProductCard } from './components/ProductCard';
import { VerdictPanel } from './components/VerdictPanel';
import {
  CATEGORIES,
  ComparisonPreset,
  MeasureCategory,
  PRESETS,
  ProductInput,
  evaluateComparison,
} from './utils/comparison';

let idCounter = 10;
function nextId() {
  idCounter += 1;
  return `opt-${idCounter}`;
}

function createInitialProductsFromPreset(preset: ComparisonPreset): ProductInput[] {
  return preset.items.map((item, idx) => ({
    id: `opt-${idx + 1}`,
    ...item,
  }));
}

function createEmptyProducts(categoryId: MeasureCategory): ProductInput[] {
  const defaultUnit = CATEGORIES[categoryId].defaultUnit;
  return [
    { id: nextId(), name: '', price: '', packCount: '1', measurePerItem: '', unit: defaultUnit },
    { id: nextId(), name: '', price: '', packCount: '1', measurePerItem: '', unit: defaultUnit },
  ];
}

export default function App() {
  const [categoryId, setCategoryId] = useState<MeasureCategory>('length');
  const [products, setProducts] = useState<ProductInput[]>(() =>
    createInitialProductsFromPreset(PRESETS[0])
  );
  const [activePresetId, setActivePresetId] = useState<string | null>(PRESETS[0].id);

  const category = CATEGORIES[categoryId];

  const summary = useMemo(
    () => evaluateComparison(products, categoryId),
    [products, categoryId]
  );

  function handleSelectCategory(nextCategory: MeasureCategory) {
    if (nextCategory === categoryId) return;
    const nextDefaultUnit = CATEGORIES[nextCategory].defaultUnit;
    setCategoryId(nextCategory);
    setActivePresetId(null);
    setProducts((prev) =>
      prev.map((item) => ({
        ...item,
        unit: nextDefaultUnit,
      }))
    );
  }

  function handleLoadPreset(preset: ComparisonPreset) {
    setCategoryId(preset.category);
    setProducts(createInitialProductsFromPreset(preset));
    setActivePresetId(preset.id);
  }

  function handleReset() {
    setActivePresetId(null);
    setProducts(createEmptyProducts(categoryId));
  }

  function handleChangeProduct(id: string, patch: Partial<ProductInput>) {
    setActivePresetId(null);
    setProducts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  function handleAddOption() {
    setActivePresetId(null);
    setProducts((prev) => [
      ...prev,
      {
        id: nextId(),
        name: '',
        price: '',
        packCount: '1',
        measurePerItem: '',
        unit: category.defaultUnit,
      },
    ]);
  }

  function handleRemoveOption(id: string) {
    setActivePresetId(null);
    setProducts((prev) => (prev.length > 2 ? prev.filter((item) => item.id !== id) : prev));
  }

  const categoryList = Object.values(CATEGORIES);

  return (
    <div className="min-h-screen bg-slate-50 pb-[env(safe-area-inset-bottom)] text-slate-900">
      {/* Top Bar */}
      <header className="border-b border-slate-200 bg-white pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          <span className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            Qual Compensa?
          </span>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <span>Limpar tudo</span>
          </button>
        </div>
      </header>

      {/* Main Single-Screen Workspace */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Intro + Controls */}
        <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
              Compare preços por peso, volume ou medida real
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-base">
              Descubra qual embalagem entrega mais produto pelo menor valor, mesmo quando os
              tamanhos e quantidades são diferentes.
            </p>
          </div>

          {/* Measure Category Selector */}
          <div
            role="tablist"
            aria-label="Tipo de medida"
            className="inline-flex w-full overflow-x-auto rounded-xl border border-slate-200 bg-slate-100 p-1 lg:w-auto"
          >
            {categoryList.map((cat) => {
              const active = cat.id === categoryId;
              return (
                <button
                  key={cat.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => handleSelectCategory(cat.id)}
                  className={`min-h-[40px] flex-1 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 lg:flex-initial focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Examples Strip */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-medium text-slate-600">Exemplos rápidos:</span>
          {PRESETS.map((preset) => {
            const isSelected = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleLoadPreset(preset)}
                className={`min-h-[44px] rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                  isSelected
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Comparison Grid + Sticky Verdict */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {products.map((product, idx) => {
                const evaluated = summary.products[idx];
                return (
                  <ProductCard
                    key={product.id}
                    index={idx}
                    input={product}
                    evaluated={evaluated}
                    category={category}
                    scale={summary.scale}
                    canRemove={products.length > 2}
                    onChange={handleChangeProduct}
                    onRemove={handleRemoveOption}
                  />
                );
              })}
            </div>

            <div className="mt-4">
              <button
                type="button"
                onClick={handleAddOption}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 sm:w-auto"
              >
                <Plus className="h-4 w-4 text-slate-500" aria-hidden="true" />
                <span>Adicionar outra opção</span>
              </button>
            </div>
          </div>

          <div className="lg:sticky lg:top-6 lg:col-span-4">
            <VerdictPanel summary={summary} />
          </div>
        </div>
      </main>
    </div>
  );
}
