const assert = require('node:assert/strict');
const { test } = require('node:test');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const entries = ['index.html', 'realtime-clock/index.html'];
const cases = [
    // UTC start, local time and date, then the next local second.
    ['Asia/Shanghai', 'zh-CN', '2024-07-31T15:59:59.800Z',
        '23:59:59 2024-07-31 Wednesday', '00:00:00 2024-08-01 Thursday'],
    ['America/Los_Angeles', 'en-US', '2025-01-01T07:59:59.800Z',
        '23:59:59 2024-12-31 Tuesday', '00:00:00 2025-01-01 Wednesday'],
    ['Asia/Kathmandu', 'ar-EG', '2024-02-28T18:14:59.800Z',
        '23:59:59 2024-02-28 Wednesday', '00:00:00 2024-02-29 Thursday'],
    ['America/New_York', 'fr-FR', '2024-03-10T06:59:59.800Z',
        '01:59:59 2024-03-10 Sunday', '03:00:00 2024-03-10 Sunday'],
];

function display(page) {
    return page.locator('#time, #date').allTextContents().then(parts => parts.join(' '));
}

async function checkLayout(page) {
    const fits = await page.evaluate(() => {
        const root = document.documentElement;
        if (root.scrollWidth > innerWidth || root.scrollHeight > innerHeight) return false;
        return ['.clock-wrapper', '#time', '#date', '.view-link'].every(selector => {
            const node = document.querySelector(selector);
            const box = node.getBoundingClientRect();
            return box.width > 0 && box.height > 0 && box.top >= 0 && box.left >= 0 &&
                box.right <= innerWidth && box.bottom <= innerHeight &&
                node.scrollWidth <= node.clientWidth;
        });
    });
    assert.ok(fits, 'Clock and switch must fit in the viewport');
}

test('Both views work directly from disk', async t => {
    const browser = await chromium.launch({ channel: 'chrome' });
    t.after(() => browser.close());

    for (const width of [390, 1280]) {
        for (const [timezoneId, locale, instant, before, after] of cases) {
            await t.test(`${width} ${timezoneId} ${locale}`, async t => {
                const page = await browser.newPage({
                    viewport: { width, height: 800 }, timezoneId, locale,
                    reducedMotion: 'reduce', serviceWorkers: 'block',
                });
                t.after(() => page.close());
                const failures = [];
                page.on('pageerror', () => failures.push('script error'));
                page.on('requestfailed', () => failures.push('resource failure'));
                await page.route('**/*', route => {
                    if (route.request().url().startsWith('file:')) return route.continue();
                    failures.push('non-file request');
                    return route.abort();
                });

                const start = Date.parse(instant);
                await page.clock.install({ time: new Date(start - 60000) });
                await page.clock.pauseAt(new Date(start));
                const backgrounds = new Set();
                for (const [i, entry] of entries.entries()) {
                    await page.goto(pathToFileURL(entry).href);
                    assert.equal(await display(page), before);
                    backgrounds.add(await page.locator('body').evaluate(el => getComputedStyle(el).backgroundImage));
                    await checkLayout(page);
                    await page.clock.runFor(199);
                    assert.equal(await display(page), before);
                    await page.clock.runFor(1);
                    assert.equal(await display(page), after);
                    await page.clock.runFor(1000);
                    assert.equal(await display(page), after.replace(':00 ', ':01 '));

                    await page.keyboard.press('Tab');
                    assert.ok(await page.locator('.view-link:focus-visible').count());
                    await page.keyboard.press('Enter');
                    await page.waitForURL(pathToFileURL(entries[1 - i]).href);
                    await page.clock.setSystemTime(new Date(start));
                    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
                    assert.equal(await display(page), before);
                }
                assert.equal(backgrounds.size, 2);
                assert.ok(!backgrounds.has('none'));
                assert.deepEqual(failures, []);
            });
        }
    }
});
