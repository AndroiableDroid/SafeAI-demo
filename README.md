# Relay
Relay helps an operations lead decide which service to investigate first. It uses a fixed October 2026 snapshot.

## Run locally

With Node.js 18 or newer, run the following from the project directory.

```sh
node server.js
```

Open [Relay](http://127.0.0.1:3000). The compiled frontend is included, so startup requires no package installation.

## A quick walkthrough

1. Start with **Weekly watch**. It ranks services by the increase in error rate, in percentage points, over the final seven selected days compared with the previous seven.
2. Click **Inspect last 14 days**. Switch between error rate and requests to see whether failures rose alongside traffic. Spend shows the cost over the same period.
3. Reset the filters and scan the table for services with persistently high error rates. Search narrows only the table. Selecting a service filters the whole page.

## How the data reaches the screen

- [server.js](server.js) reads the original JSON without modifying it and serves cleaned rows at `GET /api/usage`. The snapshot is small enough to filter in the browser.
- [dashboard.jsx](dashboard.jsx) handles filters, weekly comparisons and the React interface. [chart.js](chart.js) calculates totals and draws the animated trend. Error rate divides total errors by total requests so busy days carry their share of the weight.
- The table reports the highest daily p95. A true period-wide p95 cannot be reconstructed from daily percentiles alone.

## Data decisions

- Trimmed and lowercased service names so `Payments-API` joins `payments-api`. Removed one identical October 12 record. This leaves 240 rows across eight services and 30 days.
- Skipped missing latency for media-resize on October 5 and auth-api on October 15. Their requests, errors and costs still count.
- Excluded the October 9 search charge of −$130.28 pending confirmation. If it was a credit, affected spend totals are $130.28 too high. The dashboard marks partial totals and readings.

## Tests and development

Run `node --test test.js` without installing packages. One test checks normalization, duplicate removal and preservation of valid traffic. The other starts a temporary HTTP server and checks the page, JavaScript and cleaned API response.

For frontend changes, run `npm ci`, edit the source, then run `npm run build`. Include the regenerated `app.js` and `app.css` with the submission. The UI uses shadcn/ui components in [ui/](ui/), Tailwind CSS and Lucide icons.

## One thing I would change

I would make Weekly watch check calendar coverage before ranking services. The supplied data has one row per service per day, so comparing the last 14 rows works here. If a day goes missing, that comparison silently reaches further back. I would use explicit calendar windows and show which dates are missing instead of ranking an incomplete comparison.
