import puppeteer from 'puppeteer'
import ApiError from '../utils/ApiError.js'

const MIN_FONT_PT = 9 // never shrink below this
const STEP_PT = 0.25

// One shared browser (starting Chrome for every PDF would be slow)
let browserPromise = null
const getBrowser = () => {
  if (!browserPromise) {
    browserPromise = puppeteer
      .launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] })
      .then((b) => {
        b.on('disconnected', () => (browserPromise = null))
        return b
      })
      .catch((err) => {
        browserPromise = null
        throw err
      })
  }
  return browserPromise
}

export const renderResumePdf = async (html) => {
  const browser = await getBrowser()
  const page = await browser.newPage()

  try {
    // Only images over https may be loaded (the profile photo)
    await page.setRequestInterception(true)
    page.on('request', (req) => {
      const url = req.url()
      const ok =
        url.startsWith('data:') ||
        url.startsWith('about:') ||
        (req.resourceType() === 'image' && url.startsWith('https://'))
      ok ? req.continue() : req.abort()
    })

    await page.setViewport({ width: 794, height: 1123 }) // A4 at 96 dpi
    await page.emulateMediaType('print')
    await page.setContent(html, { waitUntil: 'networkidle0', timeout: 20000 })

    // wait until images finished (or failed)
    await page.evaluate(() =>
      Promise.all(
        [...document.images].map((img) =>
          img.complete ? 1 : new Promise((r) => (img.onload = img.onerror = r))
        )
      )
    )

    // Shrink the font step by step until the content fits one page
    const fit = await page.evaluate(
      (min, step) => {
        const pageEl = document.querySelector('.page')
        const content = document.querySelector('.content')
        const cs = getComputedStyle(pageEl)
        const avail =
          pageEl.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)
        let fs = parseFloat(pageEl.style.getPropertyValue('--fs'))
        while (true) {
          pageEl.style.setProperty('--fs', fs + 'pt')
          if (content.getBoundingClientRect().height <= avail) return { fits: true, fs }
          if (fs - step < min) return { fits: false, fs }
          fs -= step
        }
      },
      MIN_FONT_PT,
      STEP_PT
    )

    if (!fit.fits) {
      throw new ApiError(
        422,
        'Your resume is too long to fit on one page. Shorten the summary or remove some bullet points.'
      )
    }

    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    })

    return { pdf: Buffer.from(pdf), fontSize: fit.fs }
  } finally {
    await page.close()
  }
}