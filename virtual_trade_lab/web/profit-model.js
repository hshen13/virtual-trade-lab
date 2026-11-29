/* Dollars per campaign. All orders incur fulfillment and processing costs.
   Returned orders receive a full refund and incur an additional handling cost. */
function forecast(p, rate = p.rate) {
  const clicks = p.budget / p.cpc;
  const orders = clicks * rate / 100;
  const keptRevenue = p.price * (1 - p.refund / 100);
  const margin = keptRevenue - p.cost - p.price * p.fee / 100 - p.refund / 100 * p.returnCost;
  const overhead = p.fixed + p.hours * p.wage;
  const incrementalOrders = orders * p.lift / 100;
  const profit = incrementalOrders * margin - p.budget - overhead;
  const contributionPerClick = rate / 100 * p.lift / 100 * margin;
  return {clicks, orders, margin, incrementalOrders, profit, overhead,
    recognizedRevenue: orders * keptRevenue,
    breakEvenRate: p.lift > 0 && margin > 0 ? 100 * (p.budget + overhead) / (clicks * p.lift / 100 * margin) : null,
    maxCpc: Math.max(0, contributionPerClick * p.budget / (p.budget + overhead))};
}
// Both groups cover the same follow-up period. Gross receipts exclude sales tax.
// Variable expenses include fulfillment, processing and return handling.
function evaluateTrial(a, expected) {
  if (!(a.exposed > 0 && a.control > 0)) throw Error('两组人数必须大于零');
  const adMargin = a.sales - a.refunds - a.variable;
  const baseline = (a.baseSales - a.baseRefunds - a.baseVariable) * a.exposed / a.control;
  const profit = adMargin - baseline - a.spend - a.overhead;
  return {adMargin, baseline, profit, error:profit - expected};
}
if (typeof module !== 'undefined') module.exports = {forecast,evaluateTrial};
