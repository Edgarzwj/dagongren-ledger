<p align="right"><a href="./README.md">中文</a> | <strong>English</strong></p>

# Workhour Ledger

An offline ledger for income, expenses and effective hourly pay.

Track income and expenses with a little piggy bank, check your monthly balance, and see how many working hours a purchase cost. Download a single HTML file to use it offline.

[Download the ledger](打工人小账本.html?raw=true)

![The ledger home screen with fictional data](assets/ledger-home.png)

## The Problem It Solves

Most expense trackers only answer "where did my money go". But a wage earner's real anxiety is that **time is priced**: commuting, overtime, and a low hourly rate quietly eat your life.

Dagongren Ledger ties "bookkeeping" and "hourly wage" into one thread:

- Compute your **real hourly wage** (what each hour is actually worth after work costs, commute, and overtime)
- Every time you log an expense, instantly know "this cost you **X hours Y minutes of work**"
- Use **scenario simulation** to show: cutting commute by 30 min/day, reducing overtime, or a 10% raise — how much hourly wage and free time each buys back

## Core Features

- **Real hourly-wage calculator**: take-home monthly salary, pay months, work cost, on-site hours, commute, overtime — expands the formula step by step to a real hourly wage
- **10-second logging**: amount / category / note; on save it instantly converts "this ≈ X hours Y minutes of work"
- **Spending in working hours**: the home page converts this month's fixed bills and daily expenses into equivalent working days and hours.
- **Home overview**: this month's income / fixed expense / flexible expense / net balance, latest 4 records, native-SVG savings curve
- **Freedom fund & safety cushion**: progress bars visualize your financial buffer
- **Scenario simulation**: commute optimization / less overtime / raise, and their impact on hourly wage and free time
- **Editable records**: every entry can be edited (amount / category / note / date); expenses auto-recompute work-hours
- **Category budgets + alerts**: set a monthly cap per category; overspend or 80%-reach triggers red/yellow alerts on the home page
- **Expense pie chart**: a native-SVG donut on the home page shows where the money went
- **4-way filtering**: filter records by month + type + category + keyword
- **Data safety**: localStorage on-device, JSON import/export + CSV export + safe demo-data cleanup

## How It Differs From Similar Projects

The market splits into two camps; we close the loop in between:

- **Pure trackers** (ExpenseTitan, Expense_Manager, ZyPLJ/bookkeeping, Cloud-Ledger): record money only, no "time value" lens.
- **Pure real-time salary tools** (PayDance, realtime-salary-calculator, salary-timer, DevKitLab salary-ticker): tick the salary counter only, no expense tracking.
- **Spending and working time**: configure your effective hourly pay to see what each purchase cost in working time. The simulator lets you explore how a different commute or salary would affect that figure.
- **Truly offline**: many peers use Chart.js (CDN); charts break without internet. Ours is fully inline SVG, **zero external links, works offline**.
- **Single-file, zero dependency**: all CSS / JS / SVG inlined, double-click to run, no frameworks, no external APIs.

## Quick Start

1. [Download the standalone app](打工人小账本.html?raw=true), save it as `打工人小账本.html`, and open it in your browser. Keep using the same browser and file location for your ledger.
2. Open **时薪** to set your take-home pay, expenses and hours. Under **记账**, record a purchase to see how much working time it cost.
3. Under **记账 → 全部记录**, filter by month, category or keyword. Expand **按日查看** and choose a date to see its transactions and totals. The filtered totals cover recorded transactions. The home overview also deducts monthly fixed bills.
4. Open **数据** to export a JSON backup or restore one on another device.

## Comparing job offers

Open **Offer 对比** in the app. Compare two job offers using take-home pay, guaranteed salary payments, work expenses, regular hours, extra overtime and actual commuting days. In the fictional example, B yields CNY 2,050 more per average month and takes 30 more hours. Its effective hourly pay is CNY 78.33, compared with A's CNY 80.00. With its guaranteed 13 payments a year, B needs to pay CNY 16,523.08 per ordinary paycheck to match A's rate. The optional agent skill below provides the same calculation.

![The fictional offer comparison in the offline app](assets/offer-comparison.png)

[Download the installable ZIP](dist/offer-compare.zip?raw=true) · [Skill instructions](skills/offer-compare/SKILL.md) · [Worked comparison](skills/offer-compare/examples/comparison.md)

Extract the ZIP into an `offer-compare` folder in your agent's skill directory, with `SKILL.md` directly inside. Codex uses `~/.codex/skills/offer-compare/` by default. Start a fresh session and ask your agent to compare the two sample offers. Local execution uses Node.js 18+.

## Project Structure (Storage Convention)

```
dagongren-ledger/
├── 打工人小账本.html     # Standalone offline ledger
├── skills/offer-compare/ # Job offer comparison agent skill
├── dist/offer-compare.zip # Agent installation package
├── README.md            # Chinese documentation
├── README_EN.md         # English documentation
├── LICENSE              # MIT
├── docs/
│   ├── ROADMAP.md       # Iteration roadmap (absorb from peers + our innovations)
│   ├── ARCHITECTURE.md  # Single-file architecture & rules
│   └── CHANGELOG.md     # Version history
└── assets/              # Screenshots of the home screen and fictional offer comparison
```

Convention rules:

1. The app is always a single HTML file; new features are inlined into it. **No build step, no external CDN / framework.**
2. Versioning via Git Tag (e.g. `v1.0.0`) + GitHub Releases; record in `docs/CHANGELOG.md`.
3. Docs are bilingual; in-app copy is Chinese-first (target users), i18n may come later.
4. MIT license, consistent with mainstream peers, easy to share and fork.

## Data Safety & Privacy

Data lives only in your browser's localStorage, **never uploaded to any server**. Export a JSON backup often. Switching browsers / clearing cache loses data — back up regularly.

## Roadmap

See [docs/ROADMAP.md](docs/ROADMAP.md): absorb from mature peers (editable records, per-category budget overrun alerts, calendar view, category pie chart, custom categories, dark mode…) and innovate around "money ⇄ labor-time" (real-time wage widget, income-to-goods conversion, off-work countdown, overtime quantification…).

## Contributing

Forks / PRs welcome. Keep the "single-file, zero-dependency" architecture: inline all changes into `打工人小账本.html`.

For agent skill changes, edit `skills/offer-compare/`. Run `node --test tests/offer-compare.test.mjs` to check the web app's formula and `python tools/package_offer_compare.py` to rebuild the installation ZIP.

## License

[MIT](LICENSE)
