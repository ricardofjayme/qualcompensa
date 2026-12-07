export type MeasureCategory = 'length' | 'weight' | 'volume' | 'unit';

export type UnitId = 'm' | 'cm' | 'g' | 'kg' | 'mg' | 'ml' | 'L' | 'un';

export interface UnitDefinition {
  id: UnitId;
  label: string;
  name: string;
  category: MeasureCategory;
  toBaseFactor: number; // Converts this unit into the category's base unit (m, g, ml, un)
}

export interface CategoryConfig {
  id: MeasureCategory;
  label: string;
  shortHint: string;
  baseUnit: UnitId;
  defaultUnit: UnitId;
  units: UnitDefinition[];
  itemLabelPlaceholder: string;
}

export interface ProductInput {
  id: string;
  name: string;
  price: string;
  packCount: string;
  measurePerItem: string;
  unit: UnitId;
}

export interface EvaluatedProduct {
  id: string;
  name: string;
  isValid: boolean;
  priceNum: number;
  packCountNum: number;
  measurePerItemNum: number;
  unit: UnitId;
  totalInBase: number;
  pricePerBase: number;
  pricePerPrimaryRef: number;
  pricePerSecondaryRef: number;
  equivalentCostAtWinnerQty: number | null;
  savingsVsThisPct: number | null;
  moreExpensivePct: number | null;
  isWinner: boolean;
  isTiedWinner: boolean;
  rank: number | null;
}

export interface ReferenceScale {
  primaryFactor: number;
  primaryLabel: string;
  secondaryFactor: number;
  secondaryLabel: string;
}

export interface ComparisonSummary {
  category: CategoryConfig;
  scale: ReferenceScale;
  products: EvaluatedProduct[];
  validCount: number;
  winner: EvaluatedProduct | null;
  runnerUp: EvaluatedProduct | null;
  isAllTied: boolean;
  maxSavingsPct: number;
  maxEquivalentDiff: number;
}

export interface ComparisonPreset {
  id: string;
  label: string;
  category: MeasureCategory;
  items: Omit<ProductInput, 'id'>[];
}

export const CATEGORIES: Record<MeasureCategory, CategoryConfig> = {
  weight: {
    id: 'weight',
    label: 'Peso',
    shortHint: 'g, kg, mg',
    baseUnit: 'g',
    defaultUnit: 'g',
    itemLabelPlaceholder: 'Ex: Lata 400g',
    units: [
      { id: 'g', label: 'g', name: 'Gramas (g)', category: 'weight', toBaseFactor: 1 },
      { id: 'kg', label: 'kg', name: 'Quilos (kg)', category: 'weight', toBaseFactor: 1000 },
      { id: 'mg', label: 'mg', name: 'Miligramas (mg)', category: 'weight', toBaseFactor: 0.001 },
    ],
  },
  volume: {
    id: 'volume',
    label: 'Volume',
    shortHint: 'ml, L',
    baseUnit: 'ml',
    defaultUnit: 'ml',
    itemLabelPlaceholder: 'Ex: Garrafa 2L',
    units: [
      { id: 'ml', label: 'ml', name: 'Mililitros (ml)', category: 'volume', toBaseFactor: 1 },
      { id: 'L', label: 'L', name: 'Litros (L)', category: 'volume', toBaseFactor: 1000 },
    ],
  },
  length: {
    id: 'length',
    label: 'Comprimento',
    shortHint: 'm, cm',
    baseUnit: 'm',
    defaultUnit: 'm',
    itemLabelPlaceholder: 'Ex: 24 rolos × 30m',
    units: [
      { id: 'm', label: 'm', name: 'Metros (m)', category: 'length', toBaseFactor: 1 },
      { id: 'cm', label: 'cm', name: 'Centímetros (cm)', category: 'length', toBaseFactor: 0.01 },
    ],
  },
  unit: {
    id: 'unit',
    label: 'Unidades',
    shortHint: 'un, folhas',
    baseUnit: 'un',
    defaultUnit: 'un',
    itemLabelPlaceholder: 'Ex: Caixa com 20 un',
    units: [
      { id: 'un', label: 'un', name: 'Unidades (un)', category: 'unit', toBaseFactor: 1 },
    ],
  },
};

export const UNIT_MAP: Record<UnitId, UnitDefinition> = {
  m: CATEGORIES.length.units[0],
  cm: CATEGORIES.length.units[1],
  g: CATEGORIES.weight.units[0],
  kg: CATEGORIES.weight.units[1],
  mg: CATEGORIES.weight.units[2],
  ml: CATEGORIES.volume.units[0],
  L: CATEGORIES.volume.units[1],
  un: CATEGORIES.unit.units[0],
};

export const PRESETS: ComparisonPreset[] = [
  {
    id: 'toilet-paper',
    label: 'Papel higiênico (24×30m vs 36×20m)',
    category: 'length',
    items: [
      { name: 'Marca A (24 rolos × 30m)', price: '34,90', packCount: '24', measurePerItem: '30', unit: 'm' },
      { name: 'Marca B (36 rolos × 20m)', price: '38,90', packCount: '36', measurePerItem: '20', unit: 'm' },
    ],
  },
  {
    id: 'chocolate-powder',
    label: 'Achocolatado (400g vs 500g)',
    category: 'weight',
    items: [
      { name: 'Marca A (Lata 400g)', price: '12,90', packCount: '1', measurePerItem: '400', unit: 'g' },
      { name: 'Marca B (Pote 500g)', price: '15,20', packCount: '1', measurePerItem: '500', unit: 'g' },
    ],
  },
  {
    id: 'soda',
    label: 'Bebida (Fardo 350ml vs 2L)',
    category: 'volume',
    items: [
      { name: 'Pack 6 latas (350ml)', price: '21,90', packCount: '6', measurePerItem: '350', unit: 'ml' },
      { name: 'Garrafa 2 Litros', price: '10,49', packCount: '1', measurePerItem: '2', unit: 'L' },
    ],
  },
];

/**
 * Parses numbers written in Brazilian format (34,90 or 1.250,50) or standard dot format (34.90).
 */
export function parseLocaleNumber(raw: string): number {
  const cleaned = raw.replace(/[^\d.,]/g, '').trim();
  if (!cleaned) return NaN;

  const hasComma = cleaned.includes(',');
  const hasDot = cleaned.includes('.');

  let normalized = cleaned;
  if (hasComma && hasDot) {
    const lastComma = cleaned.lastIndexOf(',');
    const lastDot = cleaned.lastIndexOf('.');
    if (lastComma > lastDot) {
      normalized = cleaned.replace(/\./g, '').replace(',', '.');
    } else {
      normalized = cleaned.replace(/,/g, '');
    }
  } else if (hasComma) {
    normalized = cleaned.replace(',', '.');
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : NaN;
}

export function formatBRL(value: number, decimals = 2): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatSmartUnitBRL(value: number): string {
  if (value === 0) return formatBRL(0, 2);
  if (value < 0.1) return formatBRL(value, 4);
  if (value < 1) return formatBRL(value, 3);
  return formatBRL(value, 2);
}

export function formatMeasureTotal(totalInBase: number, category: MeasureCategory): string {
  if (!Number.isFinite(totalInBase) || totalInBase <= 0) return '—';

  if (category === 'weight') {
    if (totalInBase >= 1000) {
      return `${(totalInBase / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} kg`;
    }
    if (totalInBase < 1) {
      return `${(totalInBase * 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mg`;
    }
    return `${totalInBase.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} g`;
  }

  if (category === 'volume') {
    if (totalInBase >= 1000) {
      return `${(totalInBase / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} L`;
    }
    return `${totalInBase.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} ml`;
  }

  if (category === 'length') {
    if (totalInBase < 1) {
      return `${(totalInBase * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} cm`;
    }
    return `${totalInBase.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} m`;
  }

  return `${totalInBase.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} un`;
}

function resolveReferenceScale(category: MeasureCategory, maxTotalInBase: number): ReferenceScale {
  switch (category) {
    case 'weight':
      if (maxTotalInBase >= 500) {
        return { primaryFactor: 1000, primaryLabel: 'kg', secondaryFactor: 100, secondaryLabel: '100 g' };
      }
      return { primaryFactor: 100, primaryLabel: '100 g', secondaryFactor: 1000, secondaryLabel: 'kg' };
    case 'volume':
      if (maxTotalInBase >= 500) {
        return { primaryFactor: 1000, primaryLabel: 'L', secondaryFactor: 100, secondaryLabel: '100 ml' };
      }
      return { primaryFactor: 100, primaryLabel: '100 ml', secondaryFactor: 1000, secondaryLabel: 'L' };
    case 'length':
      if (maxTotalInBase >= 100) {
        return { primaryFactor: 100, primaryLabel: '100 m', secondaryFactor: 1, secondaryLabel: 'm' };
      }
      if (maxTotalInBase >= 1 || maxTotalInBase === 0) {
        return { primaryFactor: 1, primaryLabel: 'm', secondaryFactor: 100, secondaryLabel: '100 m' };
      }
      return { primaryFactor: 0.01, primaryLabel: 'cm', secondaryFactor: 1, secondaryLabel: 'm' };
    case 'unit':
      return { primaryFactor: 1, primaryLabel: 'un', secondaryFactor: 10, secondaryLabel: '10 un' };
  }
}

export function evaluateComparison(
  inputs: ProductInput[],
  categoryId: MeasureCategory
): ComparisonSummary {
  const category = CATEGORIES[categoryId];

  const preliminary = inputs.map((item, index) => {
    const priceNum = parseLocaleNumber(item.price);
    const packRaw = item.packCount.trim();
    const packCountNum = packRaw === '' ? 1 : parseLocaleNumber(packRaw);
    const measurePerItemNum = parseLocaleNumber(item.measurePerItem);
    const unitDef = UNIT_MAP[item.unit] ?? UNIT_MAP[category.defaultUnit];

    const isValid =
      Number.isFinite(priceNum) &&
      priceNum > 0 &&
      Number.isFinite(packCountNum) &&
      packCountNum > 0 &&
      Number.isFinite(measurePerItemNum) &&
      measurePerItemNum > 0;

    const totalInBase = isValid ? packCountNum * measurePerItemNum * unitDef.toBaseFactor : 0;
    const pricePerBase = isValid && totalInBase > 0 ? priceNum / totalInBase : 0;

    return {
      id: item.id,
      name: item.name.trim() || `Opção ${index + 1}`,
      isValid,
      priceNum,
      packCountNum,
      measurePerItemNum,
      unit: unitDef.id,
      totalInBase,
      pricePerBase,
    };
  });

  const validItems = preliminary.filter((p) => p.isValid);
  const maxTotalInBase = validItems.reduce((acc, p) => Math.max(acc, p.totalInBase), 0);
  const scale = resolveReferenceScale(categoryId, maxTotalInBase);

  const sortedValid = [...validItems].sort((a, b) => a.pricePerBase - b.pricePerBase);
  const minPricePerBase = sortedValid.length > 0 ? sortedValid[0].pricePerBase : 0;

  // Tolerance to avoid floating-point false differences on identical unit prices
  const EPSILON = 1e-9;

  const winners = sortedValid.filter(
    (p) => Math.abs(p.pricePerBase - minPricePerBase) <= minPricePerBase * EPSILON
  );
  const isAllTied = validItems.length >= 2 && winners.length === validItems.length;

  const primaryWinner = sortedValid[0] ?? null;
  const runnerUpRaw =
    sortedValid.find((p) => Math.abs(p.pricePerBase - minPricePerBase) > minPricePerBase * EPSILON) ??
    sortedValid[1] ??
    null;

  const products: EvaluatedProduct[] = preliminary.map((p) => {
    if (!p.isValid) {
      return {
        ...p,
        pricePerPrimaryRef: 0,
        pricePerSecondaryRef: 0,
        equivalentCostAtWinnerQty: null,
        savingsVsThisPct: null,
        moreExpensivePct: null,
        isWinner: false,
        isTiedWinner: false,
        rank: null,
      };
    }

    const pricePerPrimaryRef = p.pricePerBase * scale.primaryFactor;
    const pricePerSecondaryRef = p.pricePerBase * scale.secondaryFactor;
    const isThisWinner =
      validItems.length >= 2 && Math.abs(p.pricePerBase - minPricePerBase) <= minPricePerBase * EPSILON;
    const isTiedWinner = isThisWinner && winners.length > 1;

    const rankIndex = sortedValid.findIndex((sv) => sv.id === p.id);
    const rank = isThisWinner ? 1 : rankIndex + 1;

    const equivalentCostAtWinnerQty =
      primaryWinner !== null ? p.pricePerBase * primaryWinner.totalInBase : null;

    const savingsVsThisPct =
      !isThisWinner && p.pricePerBase > 0
        ? ((p.pricePerBase - minPricePerBase) / p.pricePerBase) * 100
        : 0;

    const moreExpensivePct =
      !isThisWinner && minPricePerBase > 0
        ? ((p.pricePerBase - minPricePerBase) / minPricePerBase) * 100
        : 0;

    return {
      ...p,
      pricePerPrimaryRef,
      pricePerSecondaryRef,
      equivalentCostAtWinnerQty,
      savingsVsThisPct,
      moreExpensivePct,
      isWinner: isThisWinner,
      isTiedWinner,
      rank,
    };
  });

  const winner = products.find((p) => p.isWinner) ?? null;
  const runnerUp = runnerUpRaw ? products.find((p) => p.id === runnerUpRaw.id) ?? null : null;

  const maxSavingsPct =
    winner && runnerUp && !isAllTied && runnerUp.savingsVsThisPct !== null
      ? runnerUp.savingsVsThisPct
      : 0;

  const maxEquivalentDiff =
    winner && runnerUp && !isAllTied && runnerUp.equivalentCostAtWinnerQty !== null
      ? runnerUp.equivalentCostAtWinnerQty - winner.priceNum
      : 0;

  return {
    category,
    scale,
    products,
    validCount: validItems.length,
    winner,
    runnerUp,
    isAllTied,
    maxSavingsPct,
    maxEquivalentDiff,
  };
}
