import { chromium } from "playwright";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: existsSync("/usr/bin/chromium")
    ? "/usr/bin/chromium"
    : undefined,
});
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  p.on("pageerror", (e) => console.log(e.message));
  p.setDefaultTimeout(7000);
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  await p.goto(process.env.URL || "http://localhost:3000");
  await p.getByText("Business overview").waitFor();
  if (process.env.SHOT) await p.screenshot({ path: "../scratch/forma.png" });
  for (const [tab, title] of [
    ["Finance", "transaction"],
    ["Sales", "deal"],
    ["Projects", "project"],
    ["Inventory", "product"],
    ["Team", "employee"],
  ]) {
    await click(tab);
    await p.locator("tbody button").first().click();
    await p
      .locator("form input")
      .first()
      .fill("Updated " + title);
    await click("Save " + title);
    await p.getByText("Updated " + title).waitFor();
  }
  await p.reload();
  await click("Finance");
  await click("Bill capture");
  await p.getByText("Clean invoice").click();
  await p.getByText("Fieldstone Paper").waitFor();
  await p.getByText("Fieldstone Paper").click();
  await p.getByLabel("Account category").selectOption("Office supplies");
  await p.getByLabel("Tax code").selectOption("Standard");
  await click("Approve draft");
  await p.getByText("Approved").first().waitFor();
  await click("Overview");
  await p.setViewportSize({ width: 375, height: 800 });
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= 375));
  await click("Navigation");
  await click("Inventory");
  await p.getByText("Updated product").waitFor();
  console.log("passed");
} finally {
  await browser.close();
}
