export interface DifficultyResult {
  score: number;
  label: 'easy' | 'medium' | 'hard' | 'moonshot';
}

export function computeCallDifficulty(
  entryPrice: number | undefined,
  targetPrice: number,
  direction: 'long' | 'short',
  confidence: number,
  asset: string
): DifficultyResult {
  let magnitudeFactor = 0;
  if (entryPrice && entryPrice > 0) {
    const movePct = Math.abs(targetPrice - entryPrice) / entryPrice;
    magnitudeFactor = Math.min(movePct / 0.40, 1.0);
  } else {
    magnitudeFactor = 0.1;
  }

  const majorAssets = ['BTC', 'ETH'];
  const midCapAssets = ['SOL', 'BNB', 'AVAX', 'MATIC', 'ARB', 'OP'];
  let volatilityFactor: number;
  
  if (majorAssets.includes(asset.toUpperCase())) {
    volatilityFactor = 0.8;
  } else if (midCapAssets.includes(asset.toUpperCase())) {
    volatilityFactor = 1.0;
  } else {
    volatilityFactor = 1.2;
  }

  const precisionFactor = 1 - (confidence / 100) * 0.3;
  const contrarianceFactor = direction === 'short' ? 1.15 : 1.0;

  const rawScore = (
    magnitudeFactor * 0.45 +
    (volatilityFactor / 1.2) * 0.20 +
    precisionFactor * 0.20 +
    (contrarianceFactor - 1) * 0.15
  );

  const score = 0.5 + rawScore * 2.5;
  const clamped = Math.max(0.5, Math.min(3.0, score));

  let label: DifficultyResult['label'];
  if (clamped < 1.0) label = 'easy';
  else if (clamped < 1.6) label = 'medium';
  else if (clamped < 2.3) label = 'hard';
  else label = 'moonshot';

  return { score: clamped, label };
}

export function computeMagnitudeAccuracy(
  entryPrice: number | undefined,
  targetPrice: number,
  resolvedPrice: number,
  direction: 'long' | 'short',
  status: 'correct' | 'incorrect' | 'active'
): number {
  if (!entryPrice || entryPrice === 0 || status === 'active') return 50;

  const predictedMove = Math.abs(targetPrice - entryPrice) / entryPrice;
  const actualMove = Math.abs(resolvedPrice - entryPrice) / entryPrice;

  if (predictedMove === 0) return 50;

  const ratio = actualMove / predictedMove;

  let deviation: number;
  if (ratio >= 1.0) {
    // Over-achieved target (moved further than predicted) -> minor penalty
    deviation = (ratio - 1.0) * 0.4;
  } else {
    // Under-achieved target (did not hit full predicted move) -> major penalty
    deviation = (1.0 - ratio) * 0.7;
  }

  const magnitudeScore = Math.max(0, Math.min(1, 1.0 - deviation));
  return Math.round(magnitudeScore * 100);
}
