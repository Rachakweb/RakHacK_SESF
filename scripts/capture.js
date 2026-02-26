const puppeteer = require('puppeteer');
const waitOn = require('wait-on');
const path = require('path');
const fs = require('fs');

async function captureScreenshots() {
    const outDir = path.join(__dirname, '../docs/images');
    if (!fs.existsSync(outDir)) {
        fs.mkdirSync(outDir, { recursive: true });
    }

    console.log('Waiting for frontend (http://localhost:5173)...');

    // Wait for the server to be up
    await waitOn({
        resources: ['http-get://localhost:5173'],
        timeout: 60000,
    });

    console.log('Frontend is up! Launching browser...');

    const browser = await puppeteer.launch({
        headless: "new",
        defaultViewport: { width: 1440, height: 900 }
    });

    const page = await browser.newPage();

    // Setup dark mode matchMedia
    await page.emulateMediaFeatures([
        { name: 'prefers-color-scheme', value: 'dark' },
    ]);

    console.log('Taking screenshot of Dashboard...');
    await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });
    // Wait a brief moment for any animations/charts to render
    await new Promise(r => setTimeout(r, 2000));
    await page.screenshot({ path: path.join(outDir, 'dashboard.png'), fullPage: true });

    console.log('Taking screenshot of Campaigns...');
    await page.goto('http://localhost:5173/campaigns', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(outDir, 'campaigns.png'), fullPage: true });

    console.log('Taking screenshot of Payloads...');
    await page.goto('http://localhost:5173/payloads', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(outDir, 'payloads.png'), fullPage: true });

    console.log('Taking screenshot of Settings...');
    await page.goto('http://localhost:5173/settings', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(outDir, 'settings.png'), fullPage: true });

    console.log('Taking screenshot of Gamification Platform...');
    await page.goto('http://localhost:5173/leaderboard', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(outDir, 'leaderboard.png'), fullPage: true });

    await browser.close();
    console.log('All screenshots captured successfully.');
}

captureScreenshots().catch(err => {
    console.error(err);
    process.exit(1);
});
