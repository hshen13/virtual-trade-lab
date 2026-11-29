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
/* Scenario paths are user assumptions. Decisions use completed rounds only. */
function campaignPath(plan, market, policy, pressure) {
  const base = forecast(plan);
  const rows = [];
  let spent = 0, profit = 0, reach = 0, cpc = plan.cpc;
  let scale = policy === 'pilot' ? .25 : 1;
  let action = policy === 'pilot' ? '小额试投' : '按计划投放';
  for (let i = 0; i < market.rounds; i++) {
    const tranche = Math.min(plan.budget - spent, plan.budget / market.rounds * scale);
    if (policy === 'wait' || tranche <= 0) break;
    // Finite campaign audience, random sampling with replacement across exposures.
    const clicks = tranche / cpc;
    const remaining = Math.max(0, market.audience - reach);
    const fresh = remaining * -Math.expm1(-clicks / market.audience);
    const orders = fresh * plan.rate / 100 * plan.lift / 100;
    const operating = orders * base.margin - tranche;
    const roundProfit = operating - (i === 0 ? base.overhead : 0);
    spent += tranche; profit += roundProfit; reach += fresh;
    rows.push({round:i+1, action, spend:tranche,cpc,clicks,fresh,orders,profit:roundProfit,total:profit});
    // Rival response is an explicit counterfactual rule, not fitted auction data.
    const response = operating > 0 ? market.response * tranche / (plan.budget / market.rounds) : 0;
    cpc *= 1 + (pressure + response) / 100;
    if (policy === 'pilot') {
      if (operating <= 0) break;
      scale = Math.min(2,scale*2);action = '上轮边际盈利，加码';
    }
  }
  return {rows,profit,spent,unused:plan.budget-spent};
}
if (typeof module !== 'undefined') module.exports.campaignPath = campaignPath;
