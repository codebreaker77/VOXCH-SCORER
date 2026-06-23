export type MetaGameFlagType = 'vague_call' | 'retroactive' | 'expired_unclaimed' | 'herd_follow' | 'hyperbole';

export interface MetaGameFlag {
  type: MetaGameFlagType;
  count: number;
  penalty: number;
}

export interface MetaGameResult {
  flags: MetaGameFlag[];
  totalPenalty: number;
}

export function detectMetaGaming(
  predictions: Array<{
    confidence: number;
    entryPrice?: number;
    status: 'active' | 'correct' | 'incorrect';
    decayFactor: number;
    direction: 'long' | 'short';
  }>,
  hypeFactor: number
): MetaGameResult {
  const flagMap = new Map<MetaGameFlagType, number>();

  for (const pred of predictions) {
    // Retroactive calling: Low confidence and no specified entry point
    if (pred.confidence < 58 && (!pred.entryPrice || pred.entryPrice === 0)) {
      flagMap.set('retroactive', (flagMap.get('retroactive') || 0) + 1);
    }
    
    // Expired Unclaimed: Active prediction heavily decayed (likely forgotten because it missed)
    if (pred.status === 'active' && pred.decayFactor < 0.20) {
      flagMap.set('expired_unclaimed', (flagMap.get('expired_unclaimed') || 0) + 1);
    }
  }

  // Herd Follow: Blindly spamming longs or shorts
  if (predictions.length >= 10) {
    const longCount = predictions.filter(p => p.direction === 'long').length;
    const longRatio = longCount / predictions.length;
    if (longRatio > 0.85 || longRatio < 0.15) {
      flagMap.set('herd_follow', (flagMap.get('herd_follow') || 0) + 1);
    }
  }

  // Hyperbole: Overusing hype words compared to actual technical output
  if (hypeFactor > 70) {
    flagMap.set('hyperbole', (flagMap.get('hyperbole') || 0) + 1);
  }

  const PENALTIES: Record<MetaGameFlagType, number> = {
    vague_call:       3,
    retroactive:      4,
    expired_unclaimed: 4,
    herd_follow:      5,
    hyperbole:        6,
  };

  const flags: MetaGameFlag[] = [];
  let totalPenalty = 0;

  for (const [type, count] of flagMap.entries()) {
    const isFlat = type === 'herd_follow' || type === 'hyperbole';
    const raw = isFlat ? PENALTIES[type] : Math.min(count * PENALTIES[type], 15);
    flags.push({ type, count, penalty: raw });
    totalPenalty += raw;
  }

  return {
    flags,
    totalPenalty: Math.min(12, totalPenalty), // Max meta-game penalty capped at 12
  };
}
