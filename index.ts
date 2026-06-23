export * from './difficulty';
export * from './elo';
export * from './meta-gaming';

// VOXCH Open Source Scorer Algorithm
//
// This package contains the core mathematical and logical formulas used by the VOXCH 
// dynamic forensics engine to rank analysts on a globally standardized scale.
//
// Modules Included:
// - difficulty.ts: Calculates a normalized 0.5 to 3.0 difficulty rating for a call based on magnitude, asset volatility, precision, and contrarian bias. Also calculates magnitude accuracy.
// - elo.ts: A proprietary chess-style ELO system ranging from 1000 to 3500 that evaluates analysts based on their historical expected win rates against market call difficulties.
// - meta-gaming.ts: A behavioral analysis module that penalizes manipulative patterns such as retroactive calling, herd following, and hyperbole.
