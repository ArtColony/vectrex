const {chromium} = require('playwright-core');
const assert = require('node:assert/strict');
const url = process.argv[2] || 'https://artcolony.github.io/vectrex/sleigh/';

async function verify() {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    for (const [width,height] of [[1366,800],[390,844]]) {
      const mobile = width < 500;
      const page = await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile});
      const errors = [];
      page.on('pageerror', e=>errors.push(String(e)));
      page.on('response', r=>{ if (!r.ok() && r.status()>=400) errors.push(r.url()); });
      await page.goto(url);
      const widget = page.locator('psanim-widget');
      const click = id => mobile ? page.tap('#'+id) : page.click('#'+id);
      const signal = key => widget.evaluate((w,k)=>w.signals.get(k),key);
      const wait = (key,min) => page.waitForFunction(([key,min]) =>
        document.querySelector('psanim-widget').signals.get(key) >= min,[key,min],{timeout:18000});
      await page.waitForFunction(() => document.querySelector('psanim-widget').framesDrawn>=2);
      assert.equal(await widget.evaluate(w=>w.thread),'worker');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.screenshot({path:'gallery-sleigh-'+width+'.png'});
      await click('source');
      await page.waitForFunction(()=>document.querySelector('#code').textContent.startsWith('%!PS'));
      await page.selectOption('#files','gallery/sleigh/finale.ps');
      await page.waitForFunction(()=>document.querySelector('#code').textContent.startsWith('% End sequences'));
      const counts = await page.evaluate(()=>['code','lines'].map(id=>
        document.getElementById(id).textContent.split('\n').length));
      assert.equal(counts[0],counts[1]);
      assert.equal(await page.getAttribute('#download','href'),'source/finale.ps');
      await click('close-source');
      await click('help');
      await page.locator('#instructions button').click();
      await click('start');
      await wait('phase',1);
      if (mobile) {
        await page.setViewportSize({width:844,height:390});
        await click('skip');
      }
      await wait('phase',2);
      await wait('incoming',1);
      const box = await widget.boundingBox();
      const x = box.x + (await signal('incoming.0'))/960*box.width;
      const y = box.y + (1-(await signal('incoming.1'))/540)*box.height;
      if (mobile) await page.touchscreen.tap(x,y);
      else await page.mouse.click(x,y);
      await wait('score',100);
      if (!mobile) {
        const ax = await signal('ax');
        const key = ax < 480 ? 'ArrowRight' : 'ArrowLeft';
        await page.keyboard.down(key);
        await page.waitForTimeout(180);
        await page.keyboard.up(key);
        assert.notEqual(await signal('ax'),ax);
        await page.keyboard.press('Space');
      }
      await wait('incoming',1);
      if (mobile) await click('pulse');
      else await page.keyboard.press('e');
      await wait('score',200);
      assert.ok(await signal('charge')<1);
      await click('pause');
      const pausedAt = await signal('elapsed');
      await page.waitForTimeout(200);
      assert.equal(await signal('elapsed'),pausedAt);
      await click('again');
      await wait('elapsed',pausedAt+.1);
      await click('pause');
      await click('menu');
      await page.waitForSelector('#start:visible');
      assert.deepEqual(errors,[]);
      assert.equal(await page.isVisible('#error'),false);
      await page.close();
      console.log('Sleigh Command browser checks passed at',width);
    }
  } finally { await browser.close(); }
}
verify().catch(e=>{console.error(e);process.exitCode=1;});
