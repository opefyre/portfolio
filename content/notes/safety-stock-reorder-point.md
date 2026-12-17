---
title: Safety stock formula: how much to hold and when to reorder
date: 2026-09-29
updated: 2026-12-17
summary: Calculate safety stock and the reorder point for one spare part. Compare demand and supplier delays, distinguish cycle service from fill rate, and price a higher service target.
status: published
topic: Supply chain
keywords: safety stock formula, reorder point, safety stock calculation, service level, fill rate, lead time variability, inventory management, supply chain planning, z-score
seoTitle: Safety stock formula and reorder point calculation
seoDescription: Calculate safety stock for fixed and variable supplier lead times. Follow one spare part from a 422-unit buffer to a reorder point of 1,502 units.
searchAliases: safety stock formula|stockout prevention,reorder & safety stock,,"en,seed"|service level and safety stock|safety stock and reorder point|prevent stockouts,reorder & safety stock,, en,seed|safety stock formula ecommerce|how to calculate safety stock and reorder point|reorder point and safety stock formula|cases 1 and 2 formula reorder point|service level safety stock|what is meant by calculate the cost of alternative safety stock policieis|how to set reorder points and safety stock levels|safety stock formula how to calculate reorder point|what is the 50% rule for safety stock?|how to find safety stock|how to calculate reorder point with safety stock
---

**Safety stock is extra inventory held to cover uncertainty in demand and replenishment.** The reorder point is expected demand during lead time plus that buffer. One tells you how much protection to hold; the other tells you when to order.

The calculation below follows one spare part. Allowing for variable supplier lead time raises its safety stock from 148 to 422 units and sets its reorder point at 1,502 units.

For an ecommerce item, use demand for the stock that actually fulfils those orders. If two channels draw from one shelf, include both when calculating its reorder point. Count the days until a replenishment is available to pick. A promised dispatch date alone leaves out the rest of the wait.

Vrolen’s [safety stock video](https://www.youtube.com/watch?v=84Vw90LFdwU) explains why teams keep extra inventory when demand or deliveries vary.

## Safety stock formula: which one to use?

| Conditions | Safety stock formula |
| --- | --- |
| Lead time is fixed; daily demand varies independently | z × σ<sub>d</sub> × √L |
| Demand and lead time vary independently | z × √(L × σ<sub>d</sub>² + d² × σ<sub>L</sub>²) |

Here, d is average daily demand, σ<sub>d</sub> is its standard deviation, L is lead time in days and σ<sub>L</sub> is the standard deviation of lead time. The service factor z is 1.645 for a 95% cycle service target under the normal approximation. [King's APICS guide](https://web.mit.edu/2.810/www/files/readings/King_SafetyStock.pdf) sets out these cases.

**Reorder point = d × L + safety stock.** Check it against [inventory position](/notes/inventory-position-vs-on-hand/), including outstanding orders and backorders, rather than on-hand stock alone.

These formulas need compatible time units and a suitable demand model. A 95% cycle service target concerns cycles without a stockout; [fill rate measures the share of demand supplied](/notes/cycle-service-level-vs-fill-rate/). The example below calculates both.

## The example product

A distributor stocks a fast-moving spare part. From the last six months of data:

| Input | Value |
| --- | --- |
| Average daily demand (d) | 120 units |
| Standard deviation of daily demand (σ<sub>d</sub>) | 30 units |
| Average supplier lead time (L) | 9 days |
| Standard deviation of lead time (σ<sub>L</sub>) | 2 days |
| Target cycle service level | 95% (z = 1.645) |
| Order quantity (Q) | 1,200 units |

## Step 1: demand during the lead time

The reorder point exists to cover the wait between placing an order and receiving it. On an average day, that's:

:::formula Expected demand during the lead time
d × L = 120 × 9 = **1,080 units**
:::

With constant demand and lead time under this model, the buyer would reorder at 1,080 and receive the delivery as stock ran out. The buffer covers departures from that expected path.

## Step 2: safety stock when only demand varies

The textbook starting point assumes the lead time is fixed and daily demand varies independently from day to day. Over L days, the variation grows with the square root of L, not with L itself, because good and bad days partly cancel out.

:::formula Demand variability only
σ over the lead time = σ<sub>d</sub> × √L = 30 × √9 = 90 units
Safety stock = z × 90 = 1.645 × 90 = **148 units**
:::

## Step 3: add lead-time variability

The supplier's lead time also varies: sometimes 7 days, sometimes 12, around the 9-day average. A delayed receipt leaves the distributor serving demand for longer. The next calculation includes both, assuming demand and lead-time variation are independent and the normal approximation is suitable.

:::formula Demand and lead-time variability
σ = √( L × σ<sub>d</sub>² + d² × σ<sub>L</sub>² )
= √( 9 × 30² + 120² × 2² ) = √( 8,100 + 57,600 ) = **256 units**
Safety stock = 1.645 × 256 = **422 units**
:::

Look at the two terms under the square root. Demand variation contributes 8,100. Lead-time variation contributes 57,600, seven times more. The safety stock nearly triples, from 148 to 422 units, and almost all of the increase comes from the supplier, not the customer.

In this example, improving supplier delivery reliability has the larger effect. Cutting σ<sub>L</sub> from 2 days to 1 would bring the safety stock down to about 247 units, a 41% reduction, with the same demand inputs.

## Step 4: the reorder point

:::formula Reorder point
ROP = demand during the lead time + safety stock = 1,080 + 422 = **1,502 units**
:::

Place the next order when inventory position reaches 1,502. Calculate that position from on-hand stock plus outstanding replenishment, less backorders; confirm the existing receipts before creating another order.

::figure ss-sawtooth | The classic sawtooth. Stock falls by about 120 units a day. The order goes out at 1,502 and arrives nine days later, on an average cycle just as stock reaches the safety stock. On a bad cycle, the buffer absorbs the difference.

## What is the 50% rule for safety stock?

One [common shortcut](https://business.amazon.com/en/blog/safety-stock) takes half the average demand during lead time. For this part, 120 units a day × 9 days × 0.5 gives a 540-unit buffer. Two parts with the same average get the same buffer under that rule, even if one supplier delivers like clockwork and the other regularly runs late. The shortcut gives no particular service guarantee. Compare its holding cost and observed shortages with the 422-unit policy before choosing.

## What service level really costs

The service level decides z, and z doesn't grow in a straight line. The higher you go, the more each extra point costs.

| Cycle service level | z | Safety stock (units) |
| --- | --- | --- |
| 90% | 1.282 | 328 |
| 95% | 1.645 | 422 |
| 98% | 2.054 | 526 |
| 99% | 2.326 | 596 |
| 99.9% | 3.090 | 792 |

::figure ss-curve | Safety stock against service level for the example. The curve is gentle up to about 95%, then climbs steeply.

Put a price on it. If the part costs €20 and holding inventory costs 25% of its value a year, each unit of safety stock costs €5 a year. Moving from 95% to 99% adds 174 units, or **€870 a year for this one part**. For 2,000 parts with those same costs and uncertainties, the increase would exceed a million euros a year. Real items differ, so assess the service requirement and cost for each group.

A common approach is to set targets by ABC class (high-value or high-margin items first), and adjust for how critical the item is to the customer. Spare parts that stop a production line may justify 99%. Slow-moving accessories may be fine at 90%.

## Cycle service level is not fill rate

Agree which service measure the team is targeting:

:::grid
- **Cycle service level** The share of replenishment cycles that end without a stock-out. That's what the z in the formula targets.
- **Fill rate** The share of demand shipped straight from stock. It's usually what customers actually feel.
:::

They can be very different numbers. In the example, a 95% cycle service level means 1 cycle in 20 runs short. But when a cycle does run short, it's usually by a few units, not by all 1,200. Using the standard normal loss function, the expected shortage per cycle is about 5 units:

:::formula Expected fill rate at 95% cycle service level
Expected units short per cycle = σ × G(z) = 256 × 0.0209 ≈ 5.4 units
Fill rate = 1 − 5.4 ÷ 1,200 ≈ **99.6%**
:::

So a 95% cycle service level delivers roughly a 99.6% fill rate here. If your contract promises a 98% fill rate, you may need far less safety stock than a 98% cycle service level would suggest. Agree on the definition before agreeing on the number.

## Getting the inputs right

The formula is only as good as what you feed it:

- **Use forecast error, not raw demand variation**, if you forecast. If demand has a trend or seasonality you already predict, the uncertainty is the error around the forecast, not the swings in demand itself.
- **Match the time buckets.** If you measure weekly variation, convert with the square root: σ<sub>daily</sub> ≈ σ<sub>weekly</sub> ÷ √(days per week you sell).
- **Measure lead time from order to available stock**, including receiving and quality checks, not just the supplier's quote.
- **Check the normal assumption for slow movers.** For items that sell a few units a month, the normal distribution fits poorly. Poisson-based or simulation methods work better.
- **Be careful at low service levels.** Research by Chopra, Reinhardt and Dada found that below roughly 50% to 70% cycle service level, the normal approximation can give the wrong advice, even suggesting that more reliable suppliers need a *higher* reorder point. The formulas here are for the 90% to 99% range most planners work in.
- **Recalculate regularly.** Monthly or quarterly, and after any big change in supplier or demand pattern.

Before claiming the forecast improved, check what its score measures. The [MAPE/WAPE comparison and calculator](/notes/forecast-accuracy-mape-wape/) shows why two metrics can choose different winners. For slow movers with quiet weeks, see [forecast accuracy with zero demand](/notes/forecast-accuracy-zero-demand/).<span id="where-the-real-savings-are"></span>

## Compare changes to the buffer inputs

Use the model to compare the changes the team can actually make:

| Lever | What it changes | Effect |
| --- | --- | --- |
| More reliable supplier deliveries | σ<sub>L</sub> | Biggest reduction in this example |
| Shorter lead time | L | Less demand exposure while waiting |
| Better forecasts | σ<sub>d</sub> (forecast error) | Smaller buffer for the same service |
| Differentiated service targets | z | Stock where it earns its keep |
| Reviewing more often | The period of uncertainty | Smaller buffer in periodic-review systems |

For this part, check the supplier's actual delivery spread before changing the buffer. Recalculate after any agreed delivery improvement, and track shortages alongside the stock reduction.

:::link /notes/busy-machines-slower-orders/ | Why busy machines make customers wait
Inventory and lead time are two sides of the same flow problem. Little's Law explains the other side.
:::

Further reading: [Safety Stock and Reorder Point: Size the Buffer You Actually Need](https://vrolen.com/blog/safety-stock-reorder-point/) on Vrolen.

## Sources

- King, P. L. (2011). [Crack the code: understanding safety stock and mastering its equations](https://web.mit.edu/2.810/www/files/readings/King_SafetyStock.pdf). *APICS Magazine*.
- MIT Center for Transportation & Logistics (2015). [Probabilistic inventory models: key concepts](https://courses.edx.org/asset-v1:MITx+CTL.SC1x_1+2T2015+type@asset+block/KeyConcept_Week7Lesson1.pdf). MITx CTL.SC1x.
- NIST/SEMATECH. [Critical values of the normal distribution](https://www.itl.nist.gov/div898/handbook/eda/section3/eda3671.htm). *e-Handbook of Statistical Methods*.
- Chopra, S., Reinhardt, G. & Dada, M. (2004). [The effect of lead time uncertainty on safety stocks](https://doi.org/10.1111/j.1540-5414.2004.02332.x). *Decision Sciences*, 35(1).
- Silver, E. A., Pyke, D. F. & Thomas, D. J. (2017). *Inventory and Production Management in Supply Chains*, 4th edition. CRC Press.

*The product and its numbers are illustrative.*
