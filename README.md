# Hearth & Ledger — Household Budget Site

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![make.fun rank](https://make.fun/badge/best-household-budget-site-20261126-1457/smakmostacker-coder/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![make.fun reward](https://make.fun/badge/best-household-budget-site-20261126-1457/smakmostacker-coder/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A household budget site that runs entirely offline in the browser — no
account, no upload, no tracking. Built as an entry for the make.fun bounty
**"Make the best household budget site"** (`best-household-budget-site-20261126-1457`).

## What it does

Hearth & Ledger is the Alvarez household's working budget: Maya and Jordan,
two kids, a cat, and six months of real figures.

- **Overview** — income vs spending vs what's left, savings rate, a donut of
  spending by category, a six-month income-vs-spending bar chart, upcoming
  bills, savings-goal progress and the latest transactions.
- **Transactions** — add, edit and delete entries; filter by search text,
  category and type; switch months (June–November 2026 seeded).
- **Budgets** — a monthly limit per category with live progress bars, amounts
  left or over, and limits editable in place.
- **Goals** — savings goals with progress, add funds, create or delete goals.
- **Insights** — plain-English findings worked out from the household's own
  numbers: month-on-month change, projected month-end spending, subscription
  totals, and what to do about each.

All data is stored in the browser only (`localStorage`) and persists between
visits. **Reset demo data** restores the seeded household; **Clear everything**
starts from an empty ledger.

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

No build step, no dependencies, no network requests at runtime — the site is
plain static files under `app/`:

| File | Job |
| --- | --- |
| `app/index.html` | Page shell, header and navigation |
| `app/style.css` | The whole visual design |
| `app/data.js` | Categories, budgets, goals, bills and the seeded transaction generator |
| `app/charts.js` | Canvas donut + bar charts, dependency-free |
| `app/app.js` | Routing and every page's behaviour |

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library (`vendor/makefun-frontend.ts`).

## License

MIT — see [LICENSE](LICENSE).
