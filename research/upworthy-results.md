# Results: predicting the better headline before sending (2026-11-29)

Protocol frozen before results: protocol.md. Raw output: results-raw.txt. Data: Upworthy Research Archive, CC BY 4.0 (checksums in SHA256SUMS).

| | Development (5-fold, stories kept apart) | **Held-out (used once)** |
|---|---|---|
| Pairs | 1,187 (1,160 stories) | **1,234** |
| Coin flip | 50% | 50% |
| Best single rule ("longer headline wins") | 58.0% [55.2, 60.8] | 55.3% [52.5, 58.0] |
| Text model (hashed word n-grams + surface features, logistic regression) | 71.6% [69.0, 74.1] | **67.3% [64.7, 69.9]** |

Gate (fixed in advance): beat 50% by ≥ 5 points with the interval excluding 50%, and beat the best single rule → **PASS**.

What this means: given two headlines for the same story, the model picks the one real readers clicked more about 2 times in 3, on experiments it never saw. That is "knowing the likely result before sending" for this one task.

Limits (do not over-read):
- Only pairs with a clear real difference (|z| ≥ 2.58) were scored; for near-ties nobody can call it, and the model wasn't tested there.
- One publisher, US audience, 2013–2015, clicks only. Not purchases, not other channels, not today.
- Development accuracy (71.6%) dropped to 67.3% on held-out; expect lower again on a new domain.
- Label: SYNTHETIC prediction checked against REAL past randomized experiments. Real income: still 0.

Held-out is now used; any further tuning needs new independent data.
