# Forma

Run with Node.js 22 or newer. Use `npm ci` and `npm run dev`, then visit http://localhost:3000. For production run `npm run build` followed by `npm start`. Use the standard Next.js preset on Vercel. Leave BASE_PATH unset.

Run `npm test` with the app running on port 3000. Install Chromium with `npx playwright install chromium` if needed.

## Try the workspace

- Use Quick add to create a transaction. Check how the overview changes. Hover over Cash flow, open Smart insights and export the period as CSV.
- Edit a deal stage, assign a project owner, change product stock or add an employee. Click a row to edit or delete it. Use Ctrl+K or Cmd+K for search.
- Choose Finance → Bill capture. Try Clean invoice, select an account and tax code, then approve. Repeat Slow invoice and refresh during review. Select the vendor when ready. Try Unreadable invoice and replace it. Uploaded file names containing slow or unreadable also select those simulations.
- All data stays in this browser. Approval has no payment or posting effect. Use the JD profile to reset the demo.

## Files

- app/page.tsx contains navigation, insights, forms and local storage.
- app/data.ts contains records, field definitions, calculations and the local regression forecast.
- app/Chart.tsx and app/style.css control dashboard presentation.
- app/Bills.tsx, app/capture.ts and app/bills.css handle simulated invoice extraction and review.
- test.mjs runs the browser checks.
