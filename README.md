# Military vs civic spending

Interactive comparison of one week of Department of Defense contract obligations (USAspending, Nov 10–16, 2025, grouped into 16 product/service categories by PSC code) with the civic spending line closest in dollar amount (Daily Treasury Statement withdrawals, Nov 10–14, 2025).

Hover, tap or tab to an item to highlight it and its closest-amount counterpart. Shape area is proportional to spending, on one scale for both sides.

Static site: `index.html`, `app.js`, `style.css`, `data.json`. d3 v7 is vendored (`d3.min.js`, ISC license in `d3.LICENSE`). Serve locally with `python3 -m http.server`.

Note: the two sides measure different things (7 days of contract obligations vs 4 business days of cash withdrawals).
