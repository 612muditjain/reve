const path = require('path');
const fs = require('fs');
const { performance } = require('perf_hooks');

let browserInstance = null;
let browserLaunchPromise = null;
const pdfCache = new Map();
const inFlightPdfs = new Map();
const MAX_CACHED_PDFS = 10;
const PDF_CACHE_TTL_MS = 60 * 60 * 1000;

async function getBrowser() {
  if (browserInstance && browserInstance.connected) {
    return browserInstance;
  }

  if (!browserLaunchPromise) {
    const puppeteer = require('puppeteer');
    browserLaunchPromise = puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    }).then((browser) => {
      browserInstance = browser;
      browser.once('disconnected', () => {
        if (browserInstance === browser) browserInstance = null;
      });
      return browser;
    }).finally(() => {
      browserLaunchPromise = null;
    });
  }

  return browserLaunchPromise;
}

function getCachedPdf(cacheKey) {
  const cached = pdfCache.get(cacheKey);
  if (!cached) return null;

  if (Date.now() - cached.createdAt > PDF_CACHE_TTL_MS) {
    pdfCache.delete(cacheKey);
    return null;
  }

  pdfCache.delete(cacheKey);
  pdfCache.set(cacheKey, cached);
  return cached.buffer;
}

function cachePdf(cacheKey, buffer) {
  if (pdfCache.size >= MAX_CACHED_PDFS) {
    pdfCache.delete(pdfCache.keys().next().value);
  }

  pdfCache.set(cacheKey, { buffer, createdAt: Date.now() });
}

async function generateKundliPDF(
  reportData,
  { includeMetadata = false, templateName = 'kundliReport.html' } = {}
) {
  const startedAt = performance.now();
  const cacheKey = `${templateName}:${JSON.stringify(reportData)}`;
  const cachedPdf = getCachedPdf(cacheKey);
  if (cachedPdf) {
    return includeMetadata
      ? { buffer: cachedPdf, cacheHit: true, generationMs: 0, totalMs: performance.now() - startedAt }
      : cachedPdf;
  }

  const pendingPdf = inFlightPdfs.get(cacheKey);
  if (pendingPdf) {
    const pdfBuffer = await pendingPdf;
    return includeMetadata
      ? { buffer: pdfBuffer, cacheHit: true, generationMs: 0, totalMs: performance.now() - startedAt }
      : pdfBuffer;
  }

  const generation = (async () => {
    let page = null;
    const timings = {};
    try {
      let phaseStartedAt = performance.now();
      const browser = await getBrowser();
      page = await browser.newPage();
      timings.browserAndPageMs = performance.now() - phaseStartedAt;

      phaseStartedAt = performance.now();
      const templatePath = path.join(__dirname, '../templates', templateName);
      let htmlContent = fs.readFileSync(templatePath, 'utf8');
      const encodedData = encodeURIComponent(JSON.stringify(reportData));
      htmlContent = htmlContent.replace('__REPORT_DATA__', encodedData);

      await page.setContent(htmlContent, {
        waitUntil: 'domcontentloaded',
        timeout: 120000,
      });
      timings.htmlSetupMs = performance.now() - phaseStartedAt;

      phaseStartedAt = performance.now();
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '15mm', right: '10mm', bottom: '15mm', left: '10mm' },
        displayHeaderFooter: true,
        headerTemplate: `<div style="font-size: 8px; width: 100%; text-align: center; color: #888;">Yumantra Vedic Astrology</div>`,
        footerTemplate: `<div style="font-size: 8px; width: 100%; text-align: center; color: #888;">Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>`
      });
      timings.pdfRenderMs = performance.now() - phaseStartedAt;

      cachePdf(cacheKey, pdfBuffer);
      return { buffer: pdfBuffer, timings };
    } finally {
      if (page) await page.close();
    }
  })();
  inFlightPdfs.set(cacheKey, generation);

  try {
    const result = await generation;
    return includeMetadata
      ? {
          buffer: result.buffer,
          cacheHit: false,
          generationMs: performance.now() - startedAt,
          timings: result.timings,
          totalMs: performance.now() - startedAt,
        }
      : result.buffer;
  } finally {
    inFlightPdfs.delete(cacheKey);
  }
}

module.exports = { generateKundliPDF };