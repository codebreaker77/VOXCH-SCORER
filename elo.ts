export const ELO_START = 1000;

export interface ELOState {
  rating: number;
  predictionsProcessed: number;
}

export function getKFactor(predictionsProcessed: number): number {
  if (predictionsProcessed < 10) return 40;
  if (predictionsProcessed < 50) return 25;
  return 15;
}

export function expectedOutcome(analystELO: number, difficultyScore: number): number {
  // Map difficulty score [0.5 - 3.0] to a challenge ELO [800 - 1800]
  const difficultyELO = 800 + (difficultyScore - 0.5) / 2.5 * 1000;
  return 1 / (1 + Math.pow(10, (difficultyELO - analystELO) / 400));
}

export function computeELO(
  predictions: Array<{
    status: 'correct' | 'incorrect' | 'active';
    difficultyScore: number;
    createdAt: string;
  }>,
  onChainScore: number = 100
): { finalELO: number; contributions: number[] } {
  const state: ELOState = { rating: ELO_START, predictionsProcessed: 0 };
  const contributions: number[] = [];

  const sorted = [...predictions]
    .map((p, i) => ({ ...p, originalIndex: i }))
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  for (let i = 0; i < predictions.length; i++) contributions.push(0);

  for (const pred of sorted) {
    if (pred.status === 'active') {
      contributions[pred.originalIndex] = 0;
      continue;
    }

    const k = getKFactor(state.predictionsProcessed);
    const expected = expectedOutcome(state.rating, pred.difficultyScore);
    const actual = pred.status === 'correct' ? 1 : 0;
    
    let delta = Math.round(k * (actual - expected));

    // Penalty logic for wallets with low on-chain score
    if (onChainScore < 60) {
      if (delta > 0) delta = Math.round(delta * (onChainScore / 100));
      if (delta < 0) delta = Math.round(delta * 1.5);
    }

    state.rating = Math.max(100, Math.min(3500, state.rating + delta));
    state.predictionsProcessed++;
    contributions[pred.originalIndex] = delta;
  }

  return { finalELO: state.rating, contributions };
}
