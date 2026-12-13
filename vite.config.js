import { build, defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { HOME_SEO, ROUTE_SEO, SITE_URL, DEFAULT_OG_IMAGE, SITE_LASTMOD } from './src/data/seo.js'
import { getOrganizationSchema, getWebSiteSchema, pageUrl } from './src/components/structured-data.js'
import { appIsLive } from './src/data/app.js'
import { ARTICLES, articleToPlainText, articleToHtml, getArticle } from './src/data/blog/index.js'
import { pageToStaticHtml, withCanonicalLinks } from './scripts/static-body.mjs'

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;')

const jsonLdScript = (block) =>
  `    <script type="application/ld+json">${JSON.stringify(block)}</script>`

const jsonLdBlocks = (page) =>
  Array.isArray(page.jsonld) ? page.jsonld : page.jsonld ? [page.jsonld] : []

// `data-static-seo` marks what src/components/Seo.jsx replaces once the app
// loads. The site-wide Organization and WebSite blocks are not marked: nothing
// replaces them, so they stay.
const renderJsonLd = (page) =>
  jsonLdBlocks(page)
    .map(jsonLdScript)
    .join('\n')
    .replaceAll('<script ', '<script data-static-seo ')

// Sitemap priority by route shape. Homepage is handled separately.
const priorityFor = (route) =>
  route === 'foundation' ? '0.9'
  : route.startsWith('blog/') ? '0.7'
  : /^(privacy|terms|careers|download-app|blog)$/.test(route) ? '0.6'
  : '0.8'

function buildSitemap() {
  const rows = [
    { loc: `${SITE_URL}/`, lastmod: SITE_LASTMOD, priority: '1.0' },
    // `noindex` routes (paid-ad landing variants) are excluded — telling Google
    // a page is in the sitemap and also not to index it is a contradiction.
    ...Object.entries(ROUTE_SEO)
      .filter(([, page]) => !page.noindex)
      .map(([route, page]) => ({
        loc: pageUrl(route),
        lastmod: page.lastmod || SITE_LASTMOD,
        priority: priorityFor(route),
      })),
  ]
  const body = rows
    .map(
      (u) =>
        `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`
    )
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
}

// What we tell AI engines BetterHealth is, at the top of both files below.
const LLMS_SUMMARY = [
  'BetterHealth Africa makes a free health app for iPhone and Android, built in Ghana. People use it to log local meals, track blood pressure and blood sugar, get medicine reminders and book lab tests with partner labs. A clinician reads each lab result before it reaches the patient.',
  appIsLive ? '' : 'The app is in beta and is not in the public app stores yet.',
].filter(Boolean).join(' ')

// llms.txt — the curated index AI crawlers (and the llms.txt convention) expect:
// a one-line description, then linked sections. Generated from the same ROUTE_SEO
// + article registry as everything else, so it never drifts from the site.
function buildLlmsTxt() {
  // Same exclusion as the sitemap: paid-ad landing variants are not part of the
  // site's public index and shouldn't be advertised to AI crawlers either.
  const indexable = Object.entries(ROUTE_SEO).filter(([, page]) => !page.noindex)
  const pages = indexable.filter(([r]) => !r.startsWith('blog/'))
  const posts = indexable.filter(([r]) => r.startsWith('blog/'))
  const line = ([route, page]) =>
    `- [${page.title.split(/[—|]/)[0].trim()}](${pageUrl(route)}): ${page.description}`
  return [
    '# BetterHealth Africa',
    '',
    `> ${LLMS_SUMMARY}`,
    '',
    '## Pages',
    ...pages.map(line),
    '',
    '## Health education',
    ...posts.map(line),
    '',
  ].join('\n')
}

// llms-full.txt — fuller plain-text dump for AI engines that ingest one document.
// Marketing pages contribute their meta description; blog articles contribute
// their full flattened body (the citability payload).
function buildLlmsFullTxt() {
  const out = [
    '# BetterHealth Africa — Full Content',
    '',
    LLMS_SUMMARY,
    '',
    '## Site pages',
    '',
  ]
  for (const [route, page] of Object.entries(ROUTE_SEO)) {
    if (route.startsWith('blog/')) continue
    // Same `noindex` exclusion as buildSitemap() and buildLlmsTxt(). This file
    // was the odd one out, listing the paid-ad landing variants for AI engines
    // to ingest while the other two generators deliberately withheld them.
    if (page.noindex) continue
    out.push(`### ${page.title.split(/[—|]/)[0].trim()}`, page.description, `URL: ${pageUrl(route)}`, '')
  }
  out.push('## Health education articles', '')
  for (const article of ARTICLES) {
    out.push(articleToPlainText(article), `URL: ${pageUrl(`blog/${article.slug}`)}`, '', '---', '')
  }
  return out.join('\n')
}

// Short label from a full title: "What We Test — BetterHealth Africa" -> "What We Test".
const shortTitle = (title) => title.split(/[—|]/)[0].trim()

// Static internal-link nav baked into every no-JS body fallback, so crawlers and
// AI engines that don't run JS still see the site's internal link graph.
const FALLBACK_NAV =
  '<nav aria-label="Site" class="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[14px] font-heading font-semibold text-primary">' +
  [
    ['/', 'Home'],
    ['/download-app', 'Download App'],
    ['/book-tests', 'Tests'],
    ['/what-we-test', 'What We Test'],
    ['/how-it-works', 'How It Works'],
    ['/road-to-remission', 'Road to Remission'],
    ['/guides', 'Free Guides'],
    ['/tools', 'Free Tools'],
    ['/blog', 'Blog'],
    ['/stories', 'Stories'],
    ['/for-doctors', 'For Doctors'],
    ['/for-nutritionists', 'For Nutritionists'],
    ['/for-labs', 'For Labs'],
    ['/foundation', 'Foundation'],
    ['/about', 'About Us'],
    ['/faq', 'FAQ'],
    ['/contact', 'Contact'],
    ['/privacy', 'Privacy Policy'],
    ['/terms', 'Terms of Service'],
  ]
    .map(([href, label]) => `<a href="${href}">${label}</a>`)
    .join('') +
  '</nav>'

const fallbackPage = (content) =>
  '<div class="bg-base min-h-screen"><main class="max-w-[720px] mx-auto px-6 pt-[120px] pb-16">' +
  content +
  FALLBACK_NAV +
  '</main></div>'

// Heading + description only. Used for the noindex pages, and as the backstop
// if a page cannot be rendered.
const marketingFallback = (page) =>
  fallbackPage(
    `<h1 class="text-[2rem] sm:text-[2.5rem] font-extrabold font-heading leading-[1.1] text-text-primary mb-5">${esc(shortTitle(page.title))}</h1>` +
      `<p class="text-[1.05rem] leading-[1.85] text-text-secondary font-body mb-6">${esc(page.description)}</p>`
  )

// Renders the real pages so their static HTML carries their own text, which
// cannot drift from what visitors see. Many AI crawlers never run JavaScript,
// so for them this is the whole page. A page that fails to render keeps the
// short fallback and prints a warning: that is worse for search, but a failed
// build would block the deploy.
const PRERENDER_DIR = path.resolve('node_modules/.prerender')

async function loadPageRenderer() {
  await build({
    configFile: false,
    logLevel: 'error',
    plugins: [react()],
    build: {
      ssr: 'src/entry-prerender.jsx',
      outDir: PRERENDER_DIR,
      emptyOutDir: true,
      copyPublicDir: false,
    },
  })
  return import(pathToFileURL(path.join(PRERENDER_DIR, 'entry-prerender.js')).href)
}

// Google's review of our sign-in screen reads the homepage for this.
const HOME_SIGN_IN =
  '<p class="text-[1.05rem] leading-[1.85] text-text-secondary font-body mb-6">Create an account or sign in with email, phone, or Google to book a test and access your results at <a href="https://app.betterhealth.africa">app.betterhealth.africa</a>.</p>'

// The photo a page marks fetchPriority="high" is its hero. The pre-rendered
// body has no images and React replaces it on mount, so without a preload the
// phone only asks for the hero after the page's scripts have downloaded and run.
// On mobile data that left the hero 8-9 s out on the ad landing pages.
// A hero inside <picture> may name a smaller file for phones; the preload has
// to follow the same media query, or phones fetch the big photo for nothing.
const heroImage = (rendered) => {
  const local = (src) => (src && src.startsWith('/') && !src.startsWith('//') ? src : null)
  const pictures = rendered.match(/<picture\b[\s\S]*?<\/picture>/gi) || []
  for (const img of rendered.match(/<img\b[^>]*>/gi) || []) {
    if (!/\bfetchpriority="high"/i.test(img)) continue
    const src = local(img.match(/\bsrc="([^"]+)"/)?.[1])
    if (!src) continue
    const picture = pictures.find((p) => p.includes(img)) || ''
    const sources = (picture.match(/<source\b[^>]*>/gi) || [])
      .map((tag) => ({
        media: tag.match(/\bmedia="([^"]+)"/)?.[1],
        src: local(tag.match(/\bsrcset="([^"\s,]+)"/i)?.[1]),
      }))
      .filter((source) => source.media && source.src)
    return { src, sources }
  }
  return null
}

// A page marks the part of its first screen that must show before the scripts
// arrive with data-prerender-hero (the package pages our ads open). It goes
// into the HTML as React rendered it, with the site's own classes, so the
// phone paints the photo, name and price at once instead of after ~200 KB of
// JavaScript. React then replaces it with the same markup. Forms are dropped:
// one that shows before its script submits natively (see static-body.mjs).
const splitHero = (rendered) => {
  const start = rendered.search(/<section\b[^>]*\bdata-prerender-hero\b/)
  if (start < 0) return { hero: null, rest: rendered }
  const tags = /<\/?section\b[^>]*>/g
  tags.lastIndex = start
  let depth = 0
  let match
  while ((match = tags.exec(rendered))) {
    depth += match[0].startsWith('</') ? -1 : 1
    if (depth === 0) break
  }
  if (!match) return { hero: null, rest: rendered }
  const end = match.index + match[0].length
  const hero = rendered
    .slice(start, end)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<form\b[\s\S]*?<\/form>/g, '')
  return { hero, rest: rendered.slice(0, start) + rendered.slice(end) }
}

// The element around the hero. A page whose hero needs its own page-level
// classes or attributes (the homepage's data-look sets its colours and font)
// marks its outer element data-prerender-page, and the hero is wrapped in a
// copy of that element's opening tag. The package pages use the default.
const heroWrapper = (rendered) =>
  rendered.match(/<div\b[^>]*\bdata-prerender-page\b[^>]*>/)?.[0] ??
  '<div class="bg-base min-h-screen overflow-x-hidden">'

async function renderedPage(renderPage, route, page) {
  try {
    const rendered = await renderPage(`/${route}`)
    const { hero, rest } = splitHero(rendered)
    const content = pageToStaticHtml(rest)
    if (!(hero || content).includes('<h1')) throw new Error('no <h1> in the rendered page')
    const body = hero
      ? heroWrapper(rendered) +
        hero +
        '<main class="max-w-[720px] mx-auto px-6 pt-8 pb-16">' +
        content +
        (route ? '' : HOME_SIGN_IN) +
        FALLBACK_NAV +
        '</main></div>'
      : fallbackPage(route ? content : content + HOME_SIGN_IN)
    return { body, hero: heroImage(rendered) }
  } catch (error) {
    console.warn(`[prerender] /${route}: using the short fallback. ${error.message}`)
    return { body: marketingFallback(page), hero: null }
  }
}

// No-JS body for /blog. The article list is client-rendered, so without this the
// blog index prerenders as a heading + description and exposes ZERO links to any
// article — leaving every article reachable only via sitemap.xml. Sitemap-only
// discovery with no internal links is the weakest crawl signal a URL can have,
// and it matches what GSC reported on 2026-07-26: 70 submitted, 0 indexed, with
// articles sitting at "Discovered - currently not indexed". Listing every article
// here puts the whole corpus one hop from the (already indexed) homepage, which
// also makes the articles' own 253 cross-links reachable.
const BLOG_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const fallbackDate = (iso) => {
  const [y, m, d] = String(iso).split('-').map(Number)
  return m >= 1 && m <= 12 ? `${d} ${BLOG_MONTHS[m - 1]} ${y}` : String(iso)
}

const blogIndexFallback = (page) =>
  '<div class="bg-base min-h-screen"><main class="max-w-[720px] mx-auto px-6 pt-[120px] pb-16">' +
  `<h1 class="text-[2rem] sm:text-[2.5rem] font-extrabold font-heading leading-[1.1] text-text-primary mb-5">${esc(shortTitle(page.title))}</h1>` +
  `<p class="text-[1.05rem] leading-[1.85] text-text-secondary font-body mb-6">${esc(page.description)}</p>` +
  '<ul class="list-none p-0 m-0 space-y-6">' +
  ARTICLES.map(
    (a) =>
      '<li class="border-b border-border pb-6">' +
      `<h2 class="text-[1.15rem] font-extrabold font-heading text-text-primary leading-snug mb-2"><a href="/blog/${esc(a.slug)}">${esc(a.title)}</a></h2>` +
      `<p class="text-[14px] text-text-secondary font-body leading-relaxed mb-2">${esc(a.excerpt || a.description || '')}</p>` +
      `<p class="text-[12px] text-text-secondary font-body m-0"><time datetime="${esc(a.datePublished)}">${esc(fallbackDate(a.datePublished))}</time>` +
      (a.readingMinutes ? ` &middot; ${esc(a.readingMinutes)} min read` : '') +
      '</p></li>'
  ).join('') +
  '</ul>' +
  FALLBACK_NAV +
  '</main></div>'

// Inject a no-JS body into the SPA root so crawlers/AI engines and the first
// paint see real content. Blog routes get the full article HTML; marketing
// routes get a heading + description fallback. Matches the whole #root div
// (not just an empty one) since index.html now ships a <noscript> fallback
// inside #root — React's createRoot() replaces #root's children on mount
// regardless of what's there, so this doesn't change client-side behavior.
const ROUTES = new Set(Object.keys(ROUTE_SEO))
const ROOT_DIV_RE = /<div id="root">[\s\S]*?<\/div>/
const injectBody = (html, bodyHtml) =>
  html.replace(ROOT_DIV_RE, () => `<div id="root">${withCanonicalLinks(bodyHtml, ROUTES)}</div>`)

// This is a single-page app served by Hostinger/LiteSpeed (which serves
// dist/<route>/index.html as a directory index). Without a real per-route HTML
// file, crawlers and social scrapers (which don't run JS) only ever see
// index.html's homepage meta tags on every route. This plugin writes
// dist/<route>/index.html for every route in ROUTE_SEO (src/data/seo.js) with
// the correct title/description/Open Graph/Twitter/canonical/JSON-LD baked in,
// a static no-JS body (full article HTML for blog posts, the page's own text for
// everything else, see scripts/static-body.mjs), and generates sitemap.xml + llms.txt /
// llms-full.txt from the same source, so search results, social shares, and AI
// engines all see the right data.
function prerenderSeoPlugin() {
  return {
    name: 'prerender-route-seo',
    apply: 'build',
    async closeBundle() {
      const distDir = path.resolve('dist')
      const indexPath = path.join(distDir, 'index.html')
      if (!fs.existsSync(indexPath)) return
      let base = fs.readFileSync(indexPath, 'utf8')

      // Inject site-global JSON-LD (Organization + WebSite) into the base HTML so
      // every page — homepage included — carries the entity graph in static HTML
      // that non-JS crawlers and AI engines can read. Each page below builds on
      // this enriched base, so it inherits it automatically.
      const globalJsonLd = [getOrganizationSchema(), getWebSiteSchema()]
        .map(jsonLdScript)
        .join('\n')
      base = base.replace('</head>', () => `${globalJsonLd}\n  </head>`)

      const setMeta = (html, attr, key, value) => {
        const re = new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`, 'i')
        return html.replace(re, (_, start, end) => start + esc(value) + end)
      }

      // Only a file the build actually wrote: a preload of a missing file costs a
      // request and a console warning on every visit.
      const heroPreload = (route, hero) => {
        if (!hero) return ''
        const files = [hero.src, ...hero.sources.map((source) => source.src)]
        const missing = files.find((file) => !fs.existsSync(path.join(distDir, decodeURI(file))))
        if (missing) {
          console.warn(`[prerender] /${route}: hero ${missing} is not in dist, so no preload`)
          return ''
        }
        const link = (href, media) =>
          `    <link rel="preload" as="image" href="${esc(href)}"${media ? ` media="${esc(media)}"` : ''} fetchpriority="high" />`
        if (!hero.sources.length) return link(hero.src)
        // The <img> is the fallback for every width no <source> claims. Only
        // the phone breakpoint is used today, so "not that" is enough.
        if (hero.sources.length > 1) {
          console.warn(`[prerender] /${route}: hero has ${hero.sources.length} <source>s; preloading the first only`)
        }
        const [first] = hero.sources
        return [link(first.src, first.media), link(hero.src, `not all and ${first.media}`)].join('\n')
      }

      // The values must match what src/components/Seo.jsx renders.
      const withHead = (route, page, hero = null) => {
        const url = pageUrl(route)
        const image = page.image || DEFAULT_OG_IMAGE
        const ogTitle = page.ogTitle || page.title
        const ogDescription = page.ogDescription || page.description
        let html = base
        html = html.replace(/(<title[^>]*>)[\s\S]*?(<\/title>)/, (_, start, end) => start + esc(page.title) + end)
        html = setMeta(html, 'name', 'description', page.description)
        html = setMeta(html, 'property', 'og:type', page.ogType || 'website')
        html = setMeta(html, 'property', 'og:url', url)
        html = setMeta(html, 'property', 'og:title', ogTitle)
        html = setMeta(html, 'property', 'og:description', ogDescription)
        html = setMeta(html, 'property', 'og:image', image)
        html = setMeta(html, 'property', 'twitter:title', ogTitle)
        html = setMeta(html, 'property', 'twitter:description', ogDescription)
        html = setMeta(html, 'property', 'twitter:image', image)
        html = html.replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/i, (_, start, end) => start + url + end)

        const extra = [
          `    <meta property="og:image:alt" content="${esc(page.imageAlt || page.title)}" data-static-seo />`,
          '    <meta property="og:site_name" content="BetterHealth Africa" data-static-seo />',
          // Must be in the STATIC html, not just the React <head> — Googlebot
          // reads the prerendered file, and a noindex that only appears after
          // hydration is a noindex that may never be seen.
          page.noindex ? '    <meta name="robots" content="noindex, follow" data-static-seo />' : '',
          renderJsonLd(page),
          heroPreload(route, hero),
        ].filter(Boolean).join('\n')
        return html.replace('</head>', () => `${extra}\n  </head>`)
      }

      let renderPage
      try {
        ;({ renderPage } = await loadPageRenderer())
      } catch (error) {
        console.warn(`[prerender] could not build the page renderer. ${error.message}`)
        renderPage = async () => {
          throw new Error('no page renderer')
        }
      }

      const home = await renderedPage(renderPage, '', HOME_SEO)
      fs.writeFileSync(indexPath, injectBody(withHead('', HOME_SEO, home.hero), home.body))

      for (const [route, page] of Object.entries(ROUTE_SEO)) {
        const article = route.startsWith('blog/') && getArticle(route.slice('blog/'.length))
        // noindex pages are paid-ad landing variants: they keep the short body
        // but still get their hero preloaded, since ads are where speed counts.
        const rendered = article || route === 'blog' ? null : await renderedPage(renderPage, route, page)
        const body = article
          ? articleToHtml(article)
          : route === 'blog'
            ? blogIndexFallback(page)
            : page.noindex
              ? marketingFallback(page)
              : rendered.body

        const outDir = path.join(distDir, route)
        fs.mkdirSync(outDir, { recursive: true })
        fs.writeFileSync(path.join(outDir, 'index.html'), injectBody(withHead(route, page, rendered?.hero), body))
      }

      // Generate sitemap.xml + llms.txt / llms-full.txt from the same data.
      fs.writeFileSync(path.join(distDir, 'sitemap.xml'), buildSitemap())
      fs.writeFileSync(path.join(distDir, 'llms.txt'), buildLlmsTxt())
      fs.writeFileSync(path.join(distDir, 'llms-full.txt'), buildLlmsFullTxt())
    },
  }
}

export default defineConfig({
  plugins: [react(), prerenderSeoPlugin()],
  base: '/',
  server: {
    proxy: {
      '/api/public': {
        target: 'https://app.betterhealth.africa',
        changeOrigin: true,
        secure: true,
      },
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // Explicit groups with priorities. The old manualChunks function ran
        // through Vite 8's compatibility layer, which pulls each group's
        // dependencies in with it: React itself ended up inside vendor-motion,
        // so every page had to download framer-motion (~38 KB gzipped) before
        // it could start, including pages that never animate anything.
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|react-helmet-async|react-fast-compare|invariant|shallowequal|cookie|set-cookie-parser)[\\/]/,
              priority: 30,
            },
            {
              name: 'vendor-motion',
              test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/,
              priority: 20,
            },
            {
              name: 'vendor-ui',
              test: /node_modules[\\/]lucide-react[\\/]/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
})
