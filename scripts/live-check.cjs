// Runs against the published Pages URL in a fresh, isolated Chromium profile.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

async function verify() {
  const base = new URL(process.env.PLANNER_URL);
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const response = await page.goto(base.href, { waitUntil: 'networkidle' });
    assert.equal(response.status(), 200);
    assert.equal(await page.locator('h1').innerText(), 'Preparation dashboard');
    await page.goto(new URL('#tracker/db', base).href);
    const sql = page.locator('[data-topic="db.sql"][data-phase="learn"]');
    await sql.click();
    await page.reload();
    await sql.waitFor();
    assert.ok(await sql.isChecked(), 'Topic completion persisted after reload');
    await page.goto(new URL('#dashboard', base).href);
    assert.match(await page.locator('.metric strong').nth(2).innerText(), /^1\s*\//);
    await page.goto(new URL('#plan', base).href);
    assert.equal(await page.locator('h1').innerText(), 'My study plan');
    await page.goto(new URL('#calc', base).href);
    await page.getByRole('button', { name: 'Select all', exact: true }).click();
    assert.match(await page.locator('#estimated').innerText(), /^80\s*\/\s*100/);
    await page.goto(new URL('#trends', base).href);
    const totals = await page.getByRole('row').filter({has:page.getByRole('rowheader',{name:'Total',exact:true})}).getByRole('cell').allTextContents();
    assert.deepEqual(totals, Array(6).fill('100'));
    assert.deepEqual(errors, []);
    console.log('Public dashboard HTTP 200. Tracker persistence, dashboard coverage, study plan, score calculator and six 100-mark paper totals verified.');
  } finally {
    await browser.close();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
