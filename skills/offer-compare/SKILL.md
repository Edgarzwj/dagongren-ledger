---
name: offer-compare
description: Compare two job offers by take-home pay after work costs, time spent working and commuting, effective hourly pay, and the salary required to match another offer. Use for work arrangement changes, hybrid schedules, or comparing two offers (工作机会对比、真实时薪、通勤与加班).
metadata:
  author: Edgar
---

# Offer Compare

Help a person compare their own two offers or work arrangements. Reply in their language. Give them the money and time differences in the units they use, then explain which assumptions drive the trade-off.

## Establish the inputs

Use [the two-offer example](examples/two-offers.json) as the input format. Use A and B as anonymous labels and a single currency.

- `monthlyTakeHome` is one ordinary month's take-home pay after payroll deductions. `guaranteedPayMonths` is the number of equivalent salary checks guaranteed annually. Keep a discretionary bonus separate. If only gross pay is known, ask for the user's take-home estimate before calculating a net comparison.
- `monthlyWorkCosts` includes incremental work expenses the person actually pays each month, such as transportation, parking, or extra lunch costs, net of reimbursement. Use the same definition for both offers.
- `workdaysPerMonth` counts working days, including remote days. `regularHoursPerWorkday` includes regular time committed to the job, including a mandatory on-site break if applicable. `extraOvertimeHoursPerWorkday` covers only additional hours beyond that figure. Convert weekly overtime to a per-workday average if needed.
- `roundTripCommuteMinutes` is the total out-and-back commute for one commuting day. `commuteDaysPerMonth` counts only days with that trip. For fully remote work, both can be zero. A shared weekly/monthly assumption must apply consistently to both offers.

Ask for missing values that could change the comparison. A zero is appropriate for a confirmed zero. If estimates are ranges, run the supplied endpoints as separate scenarios and label them. Where the user supplies different currencies, ask for their comparison currency and conversion rate.

## Calculate

Run `node scripts/compare.mjs examples/two-offers.json` from the skill directory to try the fictional sample. For personal numbers, pass the user's chosen local JSON file in place of the example, or pass `-` and provide the JSON via stdin. The calculator uses Node.js 18+ with its standard library. The host agent's own data settings apply to information supplied in a chat.

In an Agensi session, fetch `scripts/compare.mjs` from the skill file index and save its contents locally before running Node. Fetch the bundled JSON separately for the sample. Use the actual local paths when starting the command.

## Explain the result

Report ordinary monthly take-home separately from annual pay averaged over 12 months. Show money left after work expenses, monthly regular/overtime/commute hours, total committed hours, and effective hourly pay. The rows under `differenceBMinusA` are B minus A. More committed hours mean less time available outside work.

The ledger's effective hourly rate divides after-cost pay by all work and commute hours over the same period. B's break-even figure is the ordinary after-tax monthly salary it would need to match A's effective hourly rate, at B's stated costs, hours and pay schedule. Keep growth, benefits, time flexibility and other personal priorities separate unless the user supplied measurable values. See [the sample report](examples/comparison.md) for a worked comparison.
