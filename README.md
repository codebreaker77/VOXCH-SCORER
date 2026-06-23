# VOXCH Scorer

The VOXCH Scorer is a standalone reputation and credibility grading algorithm used to power the VOXCH analytics platform. It evaluates the credibility of crypto analysts and content creators by fusing off-chain social traction with on-chain wallet verification.

## Core Architecture

The algorithm synthesizes data through four primary processing modules, outputting a normalized Trust Score between 0 and 100.

1. **Elo Rating System**: Core probability distribution and ranking mechanics.
2. **Difficulty Modifiers**: Adjustments based on asset volatility and call magnitude.
3. **Temporal Decay**: Exponential weighting emphasizing modern accuracy.
4. **Meta-Gaming Resistance**: Sybil defense and anomaly detection.

## 1. Elo Rating Mechanics

The scorer utilizes a modified Elo rating system to track performance over time. Analysts begin at a baseline rating of 1000. Each prediction is treated as a "match" against the market.

### Expected Outcome

The probability of an analyst making a correct prediction is calculated based on their current Elo rating ($R_a$) and the difficulty of the prediction, mapped to a challenge rating ($R_d$):

$$E = \frac{1}{1 + 10^{(R_d - R_a) / 400}}$$

The challenge rating $R_d$ is derived from the difficulty score $S_d$ (ranging from 0.5 to 3.0), mathematically modeled as:

$$R_d = 800 + \frac{S_d - 0.5}{2.5} \times 1000$$

### Rating Updates

After a prediction resolves, the rating is updated using a dynamic $K$-factor that scales down as the number of processed predictions ($N$) increases, ensuring volatility stabilizes for established analysts:

$$K = \begin{cases} 
40 & \text{if } N < 10 \\
25 & \text{if } 10 \le N < 50 \\
15 & \text{if } N \ge 50 
\end{cases}$$

The new rating $R_a'$ is computed by comparing the actual outcome ($A \in \{0, 1\}$) against the expected outcome ($E$):

$$R_a' = R_a + K \times (A - E)$$

On-chain wallet scores penalize incorrect predictions. If the verified on-chain score ($S_{oc}$) is below 60, negative deltas are amplified by a factor of 1.5, while positive deltas are severely dampened.

## 2. Difficulty and Magnitude Computation

Not all market calls are equal. The difficulty score $S_d$ is determined by four factors: Magnitude ($M$), Volatility ($V$), Precision ($P$), and Contrariance ($C$).

$$Raw Score = 0.45M + 0.20\left(\frac{V}{1.2}\right) + 0.20P + 0.15(C - 1)$$
$$S_d = \max(0.5, \min(3.0, 0.5 + Raw Score \times 2.5))$$

Magnitude accuracy ensures analysts do not receive full credit for correctly predicting a direction but failing to capture the projected move. The magnitude score $S_m$ penalizes under-achieving targets heavily, applying an asymmetric deviation formula:

$$\Delta = \begin{cases} 
(R - 1.0) \times 0.4 & \text{if } R \ge 1.0 \\
(1.0 - R) \times 0.7 & \text{if } R < 1.0 
\end{cases}$$
$$S_m = \max(0, \min(1, 1.0 - \Delta))$$

Where $R$ is the ratio of the actual market move to the predicted market move.

## 3. Meta-Gaming Penalties

To prevent systemic manipulation, the engine evaluates predictions against heuristics to detect fraudulent activity. Penalties ($P_m$) subtract directly from the final Trust Score.

* **Retroactive Calling**: Predictions logged with low confidence and no entry point. (Penalty: 4 points)
* **Expired Unclaimed**: Active predictions that missed targets and were abandoned to decay. (Penalty: 4 points)
* **Herd Following**: Extreme direction biases, such as longing >85% of the time. (Penalty: 5 points)
* **Hyperbole**: High frequency of engagement-bait keywords compared to technical output. (Penalty: 6 points)

The maximum cumulative meta-gaming penalty is capped at 12 points to prevent total score zeroing from automated flag edge cases.

## Usage

```bash
npm install
```

```typescript
import { calculateFinalScore } from './voxch-scorer';

const analystData = { ... };
const onchainVerification = { ... };

const score = calculateFinalScore(analystData, onchainVerification);
console.log(`Final Trust Score: ${score.finalRating}`);
```

## License

This project is licensed under the MIT License.
