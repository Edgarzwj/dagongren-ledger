# Two offers with different commutes

The following two offers are fictional. A pays CNY 15,000 after payroll deductions for 12 months. B pays CNY 16,200 for 13 guaranteed salary payments. Each has 20 working days a month. A includes 10 commuting days and half an extra hour per workday. B includes 20 commuting days and 1.5 extra hours per workday. A round trip takes 60 minutes for both. Regular working time is eight hours per day.

| Monthly measure unless specified | Offer A | Offer B | B minus A |
| --- | ---: | ---: | ---: |
| Ordinary take-home paycheck (CNY) | 15,000 | 16,200 | +1,200 |
| Guaranteed annual take-home (CNY/year) | 180,000 | 210,600 | +30,600 |
| Annualized monthly take-home (CNY) | 15,000 | 17,550 | +2,550 |
| Work expenses (CNY) | 600 | 1,100 | +500 |
| After work expenses, annualized (CNY) | 14,400 | 16,450 | +2,050 |
| Regular hours | 160 | 160 | 0 |
| Overtime hours | 10 | 30 | +20 |
| Commuting hours | 10 | 20 | +10 |
| Total committed hours | 180 | 210 | +30 |
| Effective hourly pay (CNY/hour) | 80.00 | 78.33 | −1.67 |

B brings in CNY 2,050 more per month after work costs when its 13th paycheck is spread over the year. That takes 30 more hours per month. B's ordinary monthly paycheck would need to reach **CNY 16,523.08 after payroll deductions** to match A's hourly rate at the assumed schedule.

B's annualized pay after costs is `16,200 × 13 ÷ 12 − 1,100 = 16,450`. Its committed time is `(8 + 1.5) × 20 + 60 ÷ 60 × 20 = 210` hours. The break-even paycheck is `(80 × 210 + 1,100) × 12 ÷ 13`, rounded upward to the next cent.

**中文结论**　按全年摊算，B 扣除工作成本后每月比 A 多 2,050 元，每月多占用 30 小时，其中加班多 20 小时，通勤多 10 小时。A 的真实时薪为 80.00 元，B 为 78.33 元。按 B 的工时、成本和保证 13 薪计算，B 每份税后月薪达到 16,523.08 元时可以追平 A。

Reproduce from the skill directory with `node scripts/compare.mjs examples/two-offers.json`.
