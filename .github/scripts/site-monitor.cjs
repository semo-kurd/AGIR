const { chromium } = require('playwright');
const origin = 'https://agir.cloudzyro.app';
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
(async () => {
  const browser = await chromium.launch({headless: true});
  try {
    const page = await browser.newPage();
    let response;
    for (let attempt = 0; attempt < 4; attempt++) {
      response = await page.goto(origin + '/', {waitUntil:'domcontentloaded', timeout:30000});
      if (response && response.ok()) break;
      if (attempt < 3) await pause(8000);
    }
    if (!response || !response.ok()) throw new Error(`Home returned HTTP ${response?.status()}`);
    const lang = page.locator('.lang-select');
    await lang.waitFor({state:'visible', timeout:15000});
    await page.waitForLoadState('networkidle', {timeout:20000}).catch(() => {});
    for (let attempt = 0; attempt < 3; attempt++) {
      await lang.selectOption('en');
      try { await page.waitForFunction(() => document.documentElement.lang === 'en', null, {timeout:5000}); break; }
      catch (error) { if (attempt === 2) throw error; await pause(2000); }
    }
    const health = await page.request.get(origin + '/api/health', {timeout:30000, headers:{'Cache-Control':'no-cache'}});
    if (!health.ok()) throw new Error(`Health returned HTTP ${health.status()}`);
    const body = await health.json();
    if (!body.ok) throw new Error('Health check reported failure');
    console.log('Homepage opened, language selection worked, health check passed.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
