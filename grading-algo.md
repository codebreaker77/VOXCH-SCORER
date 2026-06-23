# VOXCH Grading Algorithm (V2 Forensics Engine)

The VOXCH grading engine evaluates analysts through a dynamic, multidimensional scoring system. It algorithmically processes public predictions, standardizes them across different assets, and grades them based on raw financial performance and behavioral integrity.

## 1. Call Difficulty Evaluation (`computeCallDifficulty`)
Not all calls are created equal. An analyst predicting a 5% move on Bitcoin is graded differently than an analyst predicting a 400% move on a micro-cap altcoin. The difficulty score (scaled 0.5 to 3.0) factors in:
- **Magnitude Factor**: The percentage difference between the entry price and the target price.
- **Volatility Factor**: Adjusted based on the asset's market cap. Major assets (BTC, ETH) receive lower volatility multipliers compared to mid-caps (SOL, AVAX) and long-tail altcoins.
- **Precision Factor**: Penalizes vague calls by evaluating the confidence and exactness of the entry/target levels provided.
- **Contrariance Factor**: Going short in a predominantly long market (or vice versa) carries a higher risk and is rewarded with a difficulty multiplier.

## 2. Magnitude Accuracy (`computeMagnitudeAccuracy`)
Evaluates the ratio between the predicted price move and the actual resolved historical price move. 
- If an analyst predicts a 20% move but the asset moves 40%, they are penalized for magnitude deviation.
- If the ratio is perfectly 1.0, the analyst receives a 100% magnitude accuracy score. 

## 3. The ELO Rating System (`computeELO`)
VOXCH uses a chess-style ELO system to rank analysts globally. Every analyst starts with a baseline rating of **1000 ELO**.
- **Expected Outcome**: Before a prediction resolves, the system calculates an expected win probability based on the Analyst's current ELO vs the Call's Difficulty ELO.
- **Delta Update**: If the analyst gets a highly difficult call correct, their ELO surges. If they miss an easy call, their ELO tanks.
- **K-Factor**: The ELO volatility decreases over time. New analysts have a high K-factor (40), meaning their score swings wildly. As they process >50 predictions, the K-factor drops to 15, stabilizing their rank.

## 4. Time Decay Factor (`computeDecayFactor`)
A call made 2 years ago holds less weight than a call made yesterday. VOXCH applies a **45-day half-life** decay to historical predictions. If an analyst stops performing, their past successes gradually fade from their active trust score.

## 5. Meta-Gaming Detection & Penalties (`detectMetaGaming`)
The algorithm actively hunts for manipulative behavior designed to game the leaderboard:
- **Retroactive Calls**: Predicting an outcome with no verifiable entry price and suspiciously low forward-looking confidence.
- **Expired Unclaimed**: Throwing out hundreds of targets and silently deleting or ignoring the ones that miss.
- **Herd Following**: Extreme imbalances in prediction directions (e.g., >85% Longs) indicating the analyst is just blindly riding market beta rather than providing alpha.
- **Hyperbole**: Using excessive hype terminology without backing it up with verifiable technical targets.
Analysts caught triggering these flags receive severe, stacking penalties to their Trust Score.

## 6. Consistency & Streak Bonuses (`computeStreakBonus`)
Consistent reliability is rewarded. Hitting 5 consecutive correct predictions grants a flat streak bonus to the analyst's Trust Score.

## 7. Credibility Tiers
Based on the aggregated Trust Score and ELO rating, analysts are automatically bucketed into on-chain reputation tiers:
- **Oracle**
- **Senior**
- **Analyst**
- **Rookie**
- **Shill** (Restricted tier for accounts with high meta-gaming flags and low accuracy)
