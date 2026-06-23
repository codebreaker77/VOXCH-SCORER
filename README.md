# 🔮 VOXCH Scorer

Welcome to the **VOXCH Scorer** open-source repository! This standalone module powers the complex, multi-layered reputation and credibility grading algorithm for the [VOXCH](https://voxch.com) advertising network and analytics platform.

VOXCH Scorer is designed to objectively evaluate the credibility and influence of crypto analysts, Key Opinion Leaders (KOLs), and content creators by analyzing both their off-chain social traction and their verified on-chain wallet activity across multiple ecosystems (EVM and Solana).

## 🌟 Key Features

* **Advanced Elo-Like Rating System**: Dynamically adjusts analyst scores based on the success/failure of their market calls, mimicking competitive matchmaking ratings.
* **Temporal Decay Mechanics**: Ensures that recent activity is weighted more heavily than past performance. Credibility requires consistent, modern accuracy—you can't coast on a good call from three years ago.
* **Meta-Gaming Resistance (Sybil Defense)**: Employs sophisticated heuristics to detect and penalize artificial engagement, wash trading, or coordinated bot networks attempting to inflate an analyst's score.
* **Multi-Chain Wallet Integration**: Natively interfaces with EVM (Ethereum, Base, Arbitrum) and Solana to verify actual "skin in the game" by mapping social claims to immutable on-chain behavior.
* **Dynamic Difficulty Adjustments**: Scales the reward/penalty ratio based on the objective difficulty of the market environment or the specific asset being analyzed.

## 📂 Architecture

The scoring engine is broken down into modular components:

* `elo.ts`: Core ranking mechanics and probability distributions.
* `difficulty.ts`: Volatility and market-condition modifiers.
* `meta-gaming.ts`: Anti-manipulation and anomaly detection algorithms.
* `index.ts`: The primary orchestrator that fuses off-chain and on-chain data into a final 0-100 `Trust Score`.

## 🤝 Open Source Commitment

We believe that reputation and influence should be transparent. By open-sourcing the VOXCH Scorer, we aim to build trust with our community, allow analysts to audit how their scores are generated, and invite the broader Web3 ecosystem to contribute to a fairer, more objective standard for crypto credibility.

## 🚀 Getting Started

To utilize the engine in your own project:

```bash
npm install
# or
yarn install
```

Import the main orchestrator:
```typescript
import { calculateFinalScore } from './voxch-scorer';

const score = calculateFinalScore(socialMetrics, onchainData);
console.log(`Analyst Trust Score: ${score.finalRating}`);
```

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
