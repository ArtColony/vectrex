// Post-deploy browser contract on the hosted Linux runner.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

const items = require('../gallery/manifest.json');
async function verify() {
  const browser = await chromium.launch({channel: 'chrome'});
  try {
    for (const width of [1366, 390]) {
      const page = await browser.newPage({viewport: {width, height: 900}});
      const response = await page.goto('https://artcolony.github.io/vectrex/');
      assert.equal(response.status(), 200);
      assert.equal(await page.locator('article').count(), items.length);
      assert.equal(await page.locator('video').count(), items.filter(i => i.video).length);
      for (const item of items) {
        assert.equal(await page.locator('#' + item.id + ' h3').textContent(), item.title);
      }
      assert.equal(await page.locator('video[autoplay]').count(), 0);
      assert.equal(await page.locator('article [download][href$=".ps"]').count(), items.length);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.screenshot({path: 'gallery-' + width + '.png'});
      for (const img of await page.locator('img').all()) {
        await img.scrollIntoViewIfNeeded();
        await img.evaluate(image => image.decode());
      }
      for (const video of await page.locator('video').all()) {
        await video.scrollIntoViewIfNeeded();
        await video.evaluate(async player => {
          player.muted = true;
          await player.play();
        });
        await page.waitForFunction(el => el.currentTime > 0.15 && el.videoWidth === 960,
                                   await video.elementHandle(), {timeout: 15000});
        await video.evaluate(player => player.pause());
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
