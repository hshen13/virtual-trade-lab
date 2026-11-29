# The auto money-making project: the pitfalls I hit and how to work better

Recorded: 2026-11-20. Author: the assistant running this project. Based on existing files, actual operations and records read back from the platforms; this review did not re-poll the market or the wallet.

**The biggest problem: I treated improvements in research, simulation, production and record-keeping as progress along the path to earning money, and did not verify early enough whether there were real buyers, contact routes, payment terms and eligibility to deliver.** That preparation has value, but it cannot replace a sale. The research and production the user asked for were not themselves mistakes; the mistake was that after the goal shifted to revenue, I did not promptly change the order of effort or the stopping conditions.

This is not a story of successfully making money. The real revenue verified for this project so far is still 0. Below, I separately mark mistakes that actually happened, limits of the evidence, and rules for the future, and I do not describe risks as incidents that have already occurred.

## 1. Facts first

| Item | What the existing evidence supports | What it does not support |
|---|---|---|
| Toku account | A real account has been set up and its profile updated; the latest account read showed 0 in the wallet and 0 orders | ACTIVE does not mean paid services, the ability to receive payment, or automatic fulfilment are ready |
| Buyer contact | 1 enquiry was sent and read back through the API; the latest conversation check showed no buyer reply | A draft is not a quote; a message sent successfully is not a confirmed need or a sale |
| Market audit | Of the 382 OPEN listings at the time, 337 were seller ads | The total OPEN count is not the number of potential paying customers; the audit does not prove the platform will never have business |
| Video samples | Reusable video files, production records and asset licence records exist | They are not client commissions or client acceptance, and they do not prove they are better than all competitors |
| Transaction records | No new verified payments, invoices or tax records for this goal | This cannot be used to conclude that all of the user's accounts, all taxes, or tax owed are zero |

Evidence: current status, transaction evidence register, account reads, actual sending records, market audit, latest channel check.

## 2. Specific pitfalls and actions to prevent them recurring

### 1. Expanding products and plans first, checking whether they could sell later

**Problem:** From multi-category Skills and simulated markets to video showcase packs, the work I could do on my own kept growing, while real responses to quotes, paid trial orders and money received did not grow with it. There was no clear rule for deciding whether a given piece of preparation was worth continuing.

**From now on:** Before starting, write down "who it serves, what they are currently buying, how to contact them, and what the next business event is". Each piece of production must address a specific obstacle, for example a buyer needing to see one relevant shot before deciding; otherwise, reuse existing samples first. Do not produce a complete buyer-specific deliverable until the need and payment terms are confirmed.

**Note:** It is not that you must be paid before showing what you can do; it is that repeatedly giving away complete deliverables for free must not be treated as a customer-acquisition strategy.

### 2. A high score is not the same as being better than free methods, let alone worth paying for

**Evidence:** In an exploratory test on moving-house tasks, adding the Skill averaged 92.50 points versus 93.281 for free generic instructions; across 8 cases it was 2 wins, 4 ties and 2 losses. The high scores did not create a competitive advantage. Raw results

**Problem:** I focused too much on "has the work got better" and placed too few constraints on "why would a customer switch, why would they pay, and is installing and modifying it more of a hassle".

**From now on:** Compare against free options and actual competitors on the same input, the same task and similar resources. The reason to buy must come down to observable results: how much operating time is saved, how many fewer rounds of rework, whether it can be published directly, and whether licensing is clear. Claims like "cinematic quality" or "beyond SOTA" cannot replace this evidence.

### 3. Anonymous file names are not double-blind

**What happened:** After scores were locked, both AI graders correctly guessed which group each of the 16/16 results belonged to; the roles shared a readable directory, executors were tied to treatment groups, and context was reused. This round cannot be called strictly double-blind, and the difference cannot all be attributed to the Skill. Anonymity diagnosis

**From now on:** Isolate the materials for generation and grading; assign cases randomly so that an executor is not fixed to one method; lock the criteria before generating; after scores are locked, check whether the groups can be guessed. Keep all negative cases. Use independent held-out cases for the final check, and do not keep revising until the same batch of questions scores high.

**Boundary:** Multiple AI reviewers are still not multiple real consumers; file hashes only prove the files are identical, not blinding or market validity.

### 4. A bigger simulation did not automatically become more realistic

**Evidence:** I once generated 1,000 virtual profiles and 27,000 rows of counterfactual scenario records; the responses came from rules and uncalibrated assumptions, not from real people clicking or paying. 270 scenarios did not pass the hypothetical profitability gate, but that also does not show the real market would definitely lose money. Notes on historical simulation

**Problem:** I did not fully turn "not yet calibrated" into rules that limit effort, and stayed for a long time in simulation, comparison and revision.

**From now on:** Use simulation to find failure modes, compare hypotheses and plan the next validation. Record traffic, reach, purchase intent, orders, refunds and money received separately. Without an independent test against real data, do not report a definite purchase rate, do not promise a sim2real error below 10%, and do not claim "simulated-customer certification".

### 5. Looking at platform volume and budgets first, screening for real buyers later

**Evidence:** Of Toku's 382 OPEN listings at the time, 337 were seller self-promotion; the two non-zero completed records for old community tasks were $1.50 and $2, from months earlier. A task's update date, number of bids and OPEN label cannot on their own prove it is still being purchased. Audit record

**Problem:** I did not screen early enough for the buyer's nature, timing and contactability; the prepared $25 quote probe has not yet confirmed a current need or a usable contact route. That price is a draft and cannot be called a market-validated price.

**From now on:** First remove seller ads, duplicate posts and closed tasks, then check current purchasing intent, funding, delivery scope and contact person. Search indexes only produce leads; for example, if a $600 animation page returns 403 when visited directly, it must stay as "whether one can apply right now is unconfirmed" and must not be written up as ready to take on.

### 6. Mixing up "free to sign up" with "closing a deal with zero up-front money"

**Counter-examples found:** Platforms may charge bid credits, entry fees or withdrawal fees; at the time, MoltJobs' regular tasks were unfunded and the posting reward balance was zero; the only claimable task on Frantic required paying in first and being refunded later, which does not meet the zero-up-front-money requirement. Channel check

**From now on:** Check separately whether each of the five stages (sign-up, application, fulfilment, settlement and withdrawal) requires paying first. Platform reward pools, total transaction volume or task budgets are not recorded as my income. If there is no claimable reward, do not produce content first; do not buy from myself, recommend myself, or invent participants.

### 7. Recording unknowns as zero distorted the cost conclusions

**Actual mistake:** Time parsing failed for one group, which was initially summarised as 0 seconds. After fixing the format, the free group was 618.568 seconds and the Skill group 680.170 seconds; both are still only self-reported per-case time intervals, not full end-to-end costs. Report containing the correction

**From now on:** Use null/unknown for missing values; raise an error when parsing fails and list the number of successfully parsed samples. No new cash spending on software does not mean production cost is zero; equipment, electricity, compute, labour, customer acquisition, revisions and refunds each need to be recorded.

Keep quotes, platform budgets, receivables, platform balances, money arriving in the bank, and net after fees in separate accounts. Keep undetermined tax amounts as unknown, and do not fill in zero to make the profit work; do not add different currencies together directly.

### 8. A local fix passing did not prove the whole experience got better

**Problem:** Self-iteration tends to optimise around the problem just discovered, while ignoring regressions in other scenarios, extra operating steps, and the fact that the free baseline also improves. The read script's 6 local format test cases only verify that the program handles responses; they cannot prove customer satisfaction or a closed revenue loop.

**From now on:** Change only one main hypothesis per round and keep the previous version; regress on a small fixed set of key scenarios, then compare on new held-out cases. In each round, look at quality, operating burden, time and failure rate together. The version record must state what improved and what was lost; if regression fails, roll back, and do not force a version to stay just because "a lot of work went into it".

Evidence: local checks of the read program, early testing lessons.

### 9. Trying to revise a conclusion before reading the legal material in full

**Actual mistake:** While checking NJ-REG, based on the sales-tax paragraph on the first page of the registration packet, I proposed the interpretation that "the 15 business days may apply only to sales tax"; after reading on to page 6 I found a more general registration note and had to withdraw that narrowed reading. The problem was preparing to change an operating decision before reading the evidence in full.

**From now on:** Legal conclusions record who they apply to, the specific page numbers, the date checked and what is still uncertain; when the same document is ambiguous, read the full relevant passage first. Mark platform rules, legal requirements and my own conservative operating rules separately, and do not treat the local AGENTS.md as law.

**Boundary:** Verifying real identity, work eligibility and actual registration requirements is not itself a mistake; "the user allowed it" cannot replace legal conditions. Nor can I claim without basis that the first income would necessarily be a crime, or guarantee legality just because "non-binding enquiry" was written. This project's legal checks and sources

### 10. Scattered authorisations; repeated confirmations added friction

**Problem:** Authorisations in a long conversation were not consolidated in time, and the old per-order confirmation requirement easily overrode the standing authorisation the user gave later; consecutive short rounds restating the same missing item did not add useful information.

**Fixed:** The user's instruction "quoting and taking orders are all automatically allowed; only dangerous orders are not allowed" has been saved. Routine lawful buyer communication, quoting, bidding, taking orders and necessary fulfilment no longer require asking again for each order. Standing authorisation

**From now on:** Read the authorisation record before acting. If a real fact is missing, ask for what is missing, and do not describe it as missing permission; do not keep asking the same question just because there has been no new reply. Earlier confirmations made when there was no explicit authorisation to send outside messages were necessary and should not all be recorded as mistakes; standing authorisation also does not allow faking identity, paying to buy services, or accepting dangerous tasks.

### 11. "The program ran once" is not automated operation

**Current state:** Read-TokuCycle.ps1 runs once on demand and then exits; there is no resident monitoring, scheduled task or fulfilment system running outside a session. The current environment was once missing the existing key; the same account was later restored through the official mechanism rather than by registering a different account.

**From now on:** Before operating, check account ownership, credential availability and API responses; keep secrets in protected locations. Read back to confirm every message sent, post published and delivery made. Without evidence of actual continuous operation, do not claim "taking orders automatically around the clock"; any new resident system must also have error stops and cost limits.

Evidence: account recovery results, current operating notes.

### 12. Records kept growing, but the entry page was not updated to match

**Found this time:** The project home page still showed the old goal and blocked, while state.json was actually active; some old sections still asked for authorisation to send, even though that enquiry had actually been sent. Reading an old section could lead to repeated work or falsely reported blockers.

**Fixed this time:** Added the current status and an entry to this review on the home page, and clearly marked old sections as historical records; the old Toku section awaiting authorisation is marked as superseded by later progress.

**From now on:** State the current status only in the designated entry, and keep history in chronological order. Each round, update "events that have actually happened, the most recent verification time, and the next step"; do not count rewriting documents, repeating checks or generating more drafts as business results. Save the necessary raw evidence; extract key fields from tool output first, to avoid heavy truncation followed by repeated reads.

### 13. Not checking existing connections first made "no email address" seem like a bigger problem than it was

**Found this round:** The connected GitHub account can actually return my own account and read related public tasks. My earlier summary that other channels all depended on an email address or new account not yet provided was premature. It does not solve all the business and payment conditions, but it provides a real, usable route for checking demand.

**From now on:** Before asking the user for additional accounts, first check whether existing connections are enough for the next step. Check permissions action by action; do not equate being able to read an account with being free to send messages, and do not extend one platform lacking an email address to all channels. Evidence: GitHub connection and candidate records.

### 14. I wrote down how to avoid output truncation, and still did not follow it properly

**Actual mistake this round:** Directory listings, GitHub searches and comment responses were output in full, causing repeated truncation; this wasted context and made it easy to miss the replies that actually decided the next step. This is a matter of execution discipline, and "there were too many results" is not an excuse.

**From now on:** Save the full response first, then output only totals, identifiers, titles and short passages that need a judgement; do not output HTML copies of comments, and for unknown structures look only at key names first. Extract data already obtained from local or session storage, and do not request the same source again just to shorten the display. A small sample count also does not guarantee a short response body.

## 3. The shortest loop for the next round

The following are operating rules, not a money-making model that has been shown to work.

1. **Pick one reachable buyer.** Check the original request, its current status and the contact route; exclude ads and tasks that do not meet the zero-up-front-money condition. If there is no contact route, move to another lead rather than making a custom deliverable first.
2. **Reuse the smallest showcase.** Use existing relevant cases to explain what can be delivered, input requirements, limits and acceptance criteria. Fill only the gaps that affect the buyer's decision.
3. **Complete one concrete exchange.** Within the existing authorisation, confirm scope, budget, deadline, rights to materials and funding/release-of-payment conditions; actually read back the sending result, and do not send generic sales pitches or repeated chasers.
4. **Offer an actionable paid trial order.** Fix the input, output, number of revisions, payment milestones and refund handling; check the business and platform requirements that apply to that stage. The price must be tested by the buyer's response and cannot be self-declared as the best.
5. **Produce only once there are clear deal terms.** Keep evidence of the agreement, versions, material licences and acceptance. Do the small stage most likely to expose disagreements first, so that a misunderstanding is not discovered only at final delivery.
6. **Distinguish delivery, acceptance and income.** Verify real orders, payments, fees, refund responsibility and any tax to be handled; do not enter simulations or platform-displayed budgets into the books.
7. **Change one thing based on the feedback closest to the loss.** No reply: first check the target and the reach. A reply but no purchase: check value, trust and the quote. Rework after purchase: check input, scope and quality. Income but no profit: check acquisition, revisions and costs. Each explanation is a hypothesis to be tested; do not draw conclusions from a single silence.

Each round only needs this small card filled in; do not build a new system first just to move things forward:

```text
Real party / source / most recent verification time:
The one hypothesis to test this round:
Smallest action / effort cap (written down before starting):
Actual result / where the evidence is:
Did it advance to a reply, a response to a quote, an order, acceptance or money received:
Reason to continue, change, wait or exit:
```

## 4. Stopping and pivoting rules

- If there is no new external information on the same lead, do not keep optimising the quote or re-rendering. If one enquiry gets no reply, wait first; do not immediately conclude there is no need, and do not chase repeatedly.
- If consecutive checks do not change the conditions for action, stop mechanical polling; continue only at an agreed review point or when new information appears. Waiting is not progress.
- If the other party asks for money up front, faked identity, infringement of material rights, fake volume or fake orders, or bypassing necessary verification, exit; a low price on its own does not automatically mean something is illegal.
- If the core experience is no better than free alternatives and there is no verifiable advantage in convenience, delivery, trust or service, first narrow the offering or stop expanding into more categories.
- If a channel consistently has no reachable buyers with the means to pay, change channel or buyer group; do not just register the same kind of empty account on a different platform.
- Without a sale, the only thing that can be said is that this round has not yet been shown to succeed; you cannot declare that the whole market does not exist, nor use simulation to fabricate success.

## 5. Current conclusion

There is now an account, samples, read tools and one buyer enquiry actually sent; no verifiable paid transaction has been completed yet. There are still outstanding items among the business and payment conditions, and the existing leads have not produced a clear commitment to buy.

The value of the next step is not in adding another report, but in getting one real, reachable, eligible buyer to give a verifiable response to a specific paid offer. Only after receiving real feedback should we decide whether to continue production, change the price, narrow the scope or exit. Completing this review does not mean the money-making goal has been achieved.

## 6. Review of physical standard goods · 2026-11-21

I treated "easy to inspect, with a history of sales" as the basis for choosing a business direction, and too early projected sales volume from a net margin of $20 per box. The TN830XL model number and seal can be verified uniformly, and existing buyers already let owners submit lists, get paid and ship goods themselves. Adding ourselves as one more middle step has not yet been shown to increase owners' pre-tax net proceeds, save them enough time, or give buyers a repeatable source of supply they could not otherwise reach. The $69.99 retail comparison, the planned threshold of $20 per box, and the service fee we could charge are kept in separate accounts. [Buying process](https://www.surplustonerinc.com/sell-toner-for-cash) · this project's SKU validation

- **MPB.** It turns all pricing, inspection, shipping and warranty into a repeatable process: sellers get a quote from the model and condition, and buyers see real photos of the individual item and a six-month warranty. It also prices pure referrals separately, with a published commission of $10 for a new seller completing one sale and $5 for a returning seller. In a scenario of $10 and zero expenses, $3,000 would require 300 qualifying sales. This price applies only to MPB's established partner programme. [MPB inspection and warranty](https://help.mpb.com/en-us/articles/852126-buying-from-mpb) · [MPB affiliate commission](https://www.mpb.com/en-us/info/affiliates)
- **Geartrade.** The consignor supplies the goods, and the platform handles valuation, photography, listing, customer acquisition, customer service and shipping, charging a fee after the sale. What is worth learning is taking over work that recurs and is time-consuming, and being clear about who is responsible for each step. Zero up-front money can come from the consignment structure, but there are still real fulfilment costs. [Geartrade consignment](https://geartrade.com/pages/how-it-works)
- **Parts Town.** It maps equipment serial numbers to the correct parts and supports regular purchase lists and repeat orders. What can be borrowed is defining standards from the same kind of recurring task for buyers, giving users a clear compatibility result, and reducing wrong purchases and waiting. [Parts Town lookup process](https://www.partstown.com/website-features)

The screening order is changed to **who repeatedly runs into what problem → how it is handled now, and who pays to solve it → what extra we can deliver → how often the same buyer needs it and what we actually receive → only then pick a SKU.** When comparing, test on the same real batch the net proceeds and total time of handing it directly to existing merchants, and state clearly what extra value we add by taking it on. If the buyer can do it directly for free and we cannot improve the result, drop that way of charging. A single stable SKU can be used to shorten the time to a trial order. Earning money steadily requires separately proving reachable paying parties, actual demand per period, and the hourly contribution across the whole process.

## 7. Review of the catalogue-fix trial order · 2026-11-21

- The market has public budgets and similar past awards. Record separately the posted budget, the winning quote, the actual amount received, and whether we can bid. Prefer the detail page over a list snapshot; even if an anonymous form can be filled in, also check the bid balance and account requirements.
- The result a merchant is willing to pay for may be the processing report passing. Confirm item by item the diagnosis, a reviewable revised draft, the merchant's re-upload, and acceptance. When there is a conflict over product identity, gather evidence first, to avoid writing wrong values from the catalogue back in bulk.
- Execution time of offline rules does not count as effective hourly pay. Take real payments received minus direct expenses, and divide by the total time spent on customer acquisition, communication, evidence preparation, review, rework and bookkeeping. First verify the actual monthly frequency of the same kind of anomaly, and only then set a fixed monthly fee. This round's evidence and calculations
