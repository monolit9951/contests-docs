import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { LANDING_COPY, reviewLabel } from './copy'
import { DATA, DEFAULT_COLUMNS, OWN_ID, REGION_FIELDS, bidiAttrs, byId, comparisonSnapshot, competitorSources, optIn, reviewPath, sourceIndex, sourcesOf, text, textLang } from './platforms'
import { sourceAnchor } from '../../links'
import { KNOWN_LOCALES, LOCALES as LIVE_LOCALES, PAGES, pagePath, sourceFile } from '../../registry'

/**
 * One data file feeds every comparison page, so a field added for one page is a field every other
 * page's components can see. Two of them roll a platform's sources into a visible list — the
 * "Sources" line under each card (`LPlatforms`) and the numbered list in "how this comparison was
 * built" (`LMethod`) — and the table prints a superscript whose number comes from the same order.
 *
 * The eight per-country columns exist for the regional pages only. These tests are the promise
 * that adding them, and adding more of them later, leaves the twenty pages that never print a
 * country column with exactly the source list they had.
 */

// Every language the build knows, not only the live trees: a regional column shown on an Arabic
// page the day the Arabic tree is declared must already have its Arabic heading.
const LOCALES = KNOWN_LOCALES

describe('per-country columns', () => {
  it('exist on every platform, with a state, a source and English text', () => {
    for (const platform of DATA.platforms) {
      for (const key of REGION_FIELDS) {
        const field = platform.fields[key]
        expect(field, `${platform.id}.${key}`).toBeDefined()
        expect(['yes', 'no', 'partial', 'unknown'], `${platform.id}.${key}`).toContain(field.state)
        expect(field.source?.url, `${platform.id}.${key}`).toMatch(/^https:\/\//)
        expect(field.source?.date, `${platform.id}.${key}`).toMatch(/^\d{4}-\d{2}-\d{2}$/)
        // `text` falls back to English, so an English string is what every locale renders.
        expect(typeof field.text?.en, `${platform.id}.${key}`).toBe('string')
      }
    }
  })

  it('never states a country claim without the source page it came from', () => {
    for (const platform of DATA.platforms) {
      for (const key of REGION_FIELDS) {
        const field = platform.fields[key]
        if (field.text?.en) expect(field.source?.url, `${platform.id}.${key}`).toBeTruthy()
      }
    }
  })

  it('has a column label in every interface locale, so no table prints a raw key', () => {
    for (const key of REGION_FIELDS) {
      for (const locale of LOCALES) {
        expect(LANDING_COPY[locale].columns[key], `${locale}.${key}`).toBeTruthy()
      }
    }
  })

  it('is not one of the columns a page gets by default', () => {
    // A regional column is opt-in from frontmatter. If one leaked into the defaults it would
    // appear on every comparison table in the corpus.
    for (const key of REGION_FIELDS) expect(DEFAULT_COLUMNS).not.toContain(key)
  })
})

describe('source roll-up stays scoped to what a page shows', () => {
  const regionUrls = (id: string) =>
    new Set(REGION_FIELDS.map((key) => byId(id)?.fields[key]?.source?.url).filter(Boolean) as string[])

  it('leaves a per-country source out of a platform-wide list', () => {
    for (const platform of DATA.platforms) {
      const listed = new Set(sourcesOf(platform).map((s) => s.url))
      const regionOnly = [...regionUrls(platform.id)].filter(
        (url) =>
          !Object.entries(platform.fields).some(
            ([key, field]) => !REGION_FIELDS.includes(key) && field.source?.url === url
          )
      )
      for (const url of regionOnly) expect(listed, `${platform.id} ${url}`).not.toContain(url)
    }
  })

  it('adds it back for the page that renders the column', () => {
    const whop = byId('whop')!
    const url = whop.fields.nigeria.source!.url
    expect(sourcesOf(whop).map((s) => s.url)).not.toContain(url)
    expect(sourcesOf(whop, ['nigeria']).map((s) => s.url)).toContain(url)
    // And only that column's source: asking for Nigeria does not drag in the other seven.
    expect(sourcesOf(whop, ['nigeria']).length).toBe(sourcesOf(whop).length + 1)
  })

  it('never renumbers the sources an existing page already cites', () => {
    // The superscript in a table cell is this number. A regional column may only ever append.
    for (const platform of DATA.platforms) {
      const before = sourcesOf(platform).map((s) => s.url)
      const after = sourcesOf(platform, [...REGION_FIELDS]).map((s) => s.url)
      expect(after.slice(0, before.length)).toEqual(before)
      for (const url of before) {
        expect(sourceIndex(platform, url, [...REGION_FIELDS])).toBe(sourceIndex(platform, url))
      }
    }
  })

  it('keeps every card footer host list unchanged for the cards that show no country', () => {
    // `LPlatforms` dedupes sources by host and prints the first one's date. Both are derived from
    // this order, so the non-regional prefix being stable is what keeps those footers stable.
    for (const platform of DATA.platforms) {
      const hosts = (shown: string[]) => [
        ...new Set(sourcesOf(platform, shown).map((s) => new URL(s.url).hostname.replace(/^www\./, ''))),
      ]
      expect(hosts([])).toEqual(hosts(DEFAULT_COLUMNS))
    }
  })
})

describe('a page lists each address its reader opens once', () => {
  // Our own pages are cited in whichever language a number was read in, and `sourceAnchor` sends the
  // reader to their own version. So two different urls can open one address on one page: a field
  // that cites the Russian "DareBay in numbers" and a country column that cites the English version
  // both open /en/about/darebay-at-a-glance on an English regional page. The list printed that
  // address twice with two dates.
  const opens = (url: string, locale: (typeof LOCALES)[number]) => sourceAnchor(url, locale).href

  it('merges the Russian and English "DareBay in numbers" on an English page with a country column', () => {
    // Since 2026-09-25 DareBay's threshold cites the English rate page and its India column cites the
    // terms, so no field of the data file pairs the Russian and the English "DareBay in numbers" any
    // more: the case is set up on a copy of DareBay's entry.
    const real = byId('darebay')!
    const russian = { url: 'https://darebay.com/o-proekte/darebay-v-tsifrakh', date: real.fields.threshold.source!.date }
    const english = { url: 'https://darebay.com/en/about/darebay-at-a-glance', date: '2026-09-18' }
    const darebay = {
      ...real,
      fields: {
        ...real.fields,
        threshold: { ...real.fields.threshold, source: russian },
        india: { ...real.fields.india, source: english },
      },
    }
    const glance = sourcesOf(darebay, ['india'], 'en').filter((s) => opens(s.url, 'en') === '/en/about/darebay-at-a-glance')
    expect(glance).toHaveLength(1)
    // The entry kept is the first field's, as when two fields cite one url.
    expect(glance[0]).toEqual(darebay.fields.threshold.source)
    // Without a page language the list is still one entry per url as written.
    expect(sourcesOf(darebay, ['india']).map((s) => s.url)).toEqual(
      expect.arrayContaining(['https://darebay.com/o-proekte/darebay-v-tsifrakh', 'https://darebay.com/en/about/darebay-at-a-glance'])
    )
  })

  // What a comparison page can render: no country column, the default columns, every country.
  const VIEWS: readonly (readonly string[])[] = [[], DEFAULT_COLUMNS, [...REGION_FIELDS]]

  it('never lists one address twice, and numbers every cell by the entry that opens its address', () => {
    for (const platform of DATA.platforms) {
      for (const locale of LOCALES) {
        for (const shown of VIEWS) {
          const addresses = sourcesOf(platform, shown, locale).map((s) => opens(s.url, locale))
          expect(new Set(addresses).size, `${platform.id} on ${locale}`).toBe(addresses.length)
          for (const [key, field] of Object.entries(platform.fields)) {
            // A cell the page does not render has no number: a regional or page-only column it does not show.
            if (!field.source?.url || (optIn(key) && !shown.includes(key))) continue
            const index = sourceIndex(platform, field.source.url, shown, locale)
            expect(addresses[index - 1], `${platform.id}.${key} on ${locale}`).toBe(opens(field.source.url, locale))
          }
        }
      }
    }
  })

  it('still only appends for a regional column, in every language', () => {
    for (const platform of DATA.platforms) {
      for (const locale of LOCALES) {
        const before = sourcesOf(platform, [], locale)
        const after = sourcesOf(platform, [...REGION_FIELDS], locale)
        expect(after.slice(0, before.length), `${platform.id} on ${locale}`).toEqual(before)
      }
    }
  })
})

describe('the platforms every regional page compares', () => {
  it('answers the country question in English for each one', () => {
    // `unknown` with no text is a real answer ("not stated"); anything else must say something.
    for (const platform of DATA.platforms) {
      for (const key of REGION_FIELDS) {
        const field = platform.fields[key]
        if (field.state !== 'unknown') expect(text(platform, key, 'en'), `${platform.id}.${key}`).not.toBe('')
      }
    }
  })

  it('never claims DareBay pays somewhere without the no-country-list statement behind it', () => {
    // DareBay excludes no country, so every regional cell says so ("no country list" since
    // 2026-09-25, "no exclusion list" in the cells the regional pass has not reworded yet) and cites
    // a darebay.com page.
    // A regional cell describes the platform's payout availability. Local rules, crypto risks
    // and taxes are separate user responsibilities, not evidence that a payout is unavailable.
    // Both `yes` and `partial` are supported; a `partial` cell must name the payment rail.
    const darebay = byId('darebay')!
    for (const key of REGION_FIELDS) {
      const field = darebay.fields[key]
      expect(['yes', 'partial'], `darebay.${key}`).toContain(field.state)
      expect(field.text?.en, `darebay.${key}`).toMatch(/\bno (?:exclusion|country) list\b/)
      expect(field.source?.url).toMatch(/^https:\/\/darebay\.com\//)
      if (field.state === 'partial') expect(field.text?.en, `darebay.${key}`).toContain('USDT on TON')
    }
  })
})

describe('the compact dollars-per-1,000-views column', () => {
  // `cpm` restates a platform's published rate as a short cell ("$1–$3", "₹30–₹70 (≈$0.31–$0.73)")
  // for the pages that ask for it in `compare.columns`. The long `rate` text stays the source of the
  // wording; this cell only has to be present, sourced and honest about what is not published.
  it('has a heading in every interface locale', () => {
    for (const locale of LOCALES) expect(LANDING_COPY[locale].columns.cpm, locale).toBeTruthy()
  })

  it('exists on every platform, with the page and date it restates', () => {
    for (const platform of DATA.platforms) {
      const field = platform.fields.cpm
      expect(field, platform.id).toBeDefined()
      expect(typeof field.text?.en, platform.id).toBe('string')
      expect(field.source?.url, platform.id).toMatch(/^https:\/\//)
      expect(field.source?.date, platform.id).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
  })

  it('sorts only on a number the platform published', () => {
    // An empty cell prints "not published"; a sortable value behind it would rank a guess.
    for (const platform of DATA.platforms) {
      const field = platform.fields.cpm
      if (!field.text?.en) expect(field.value ?? null, platform.id).toBeNull()
      if (typeof field.value === 'number') expect(field.value, platform.id).toBeGreaterThan(0)
    }
  })

  it('is opt-in, not one of the columns a page gets by default', () => {
    expect(DEFAULT_COLUMNS).not.toContain('cpm')
  })
})

describe('the payout-of-a-hit column', () => {
  // `hit` is a score we work out from public boards: what the middle live TikTok campaign can pay for
  // one clip with a million views. It decides who stands first, our own row included, so the order of
  // a page that shows it has to follow the numbers and nothing else.
  const pages = PAGES.flatMap((entry) => LOCALES.filter((locale) => entry.slugs[locale] !== undefined).map((locale) => sourceFile(entry, locale)!))
    .map((file) => ({ file, path: fileURLToPath(new URL(`../../../${file}`, import.meta.url)) }))
    .filter(({ path }) => existsSync(path))
    .map(({ file, path }) => ({ file, body: readFileSync(path, 'utf8') }))
    .map(({ file, body }) => ({ file, body, ids: /^compare:[\s\S]*?^  ids: \[([^\]]+)\]/m.exec(body)?.[1].split(',').map((id) => id.trim()) ?? [], hit: /^compare:[\s\S]*?^  columns: \[hit,/m.test(body) }))
    .filter((page) => page.hit)

  it('has a heading in every interface locale and is opt-in', () => {
    for (const locale of LOCALES) expect(LANDING_COPY[locale].columns.hit, locale).toBeTruthy()
    expect(optIn('hit')).toBe(true)
    expect(DEFAULT_COLUMNS).not.toContain('hit')
  })

  it('states the number it sorts by, with the board and the day it was read', () => {
    for (const platform of DATA.platforms) {
      const field = platform.fields.hit
      if (!field) continue
      expect(typeof field.value, platform.id).toBe('number')
      for (const written of Object.values(field.text)) expect(written, platform.id).toContain(`$${field.value}`)
      expect(field.source?.url, platform.id).toMatch(/^https:\/\//)
      expect(field.source?.date, platform.id).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
  })

  it('puts scored platforms first, best paid first, on every page that shows it', () => {
    expect(pages.length).toBeGreaterThan(0)
    for (const { file, ids } of pages) {
      const scores = ids.map((id) => byId(id)?.fields.hit?.value ?? null)
      const scored = scores.filter((score): score is number => score !== null)
      expect(scores.slice(0, scored.length), file).toEqual(scored)
      expect([...scored].sort((a, b) => b - a), file).toEqual(scored)
    }
  })

  it('agrees with the ranking table written in the English roundup', () => {
    const roundup = pages.find((page) => page.file === 'en/earnings/best-clipping-platforms.md')!
    const written = [...roundup.body.matchAll(/^\| \d+\. [^|]*\| \*\*\$(\d+)\*\* \|/gm)].map((match) => Number(match[1]))
    expect(written).toEqual(roundup.ids.map((id) => byId(id)?.fields.hit?.value).filter((score) => score !== undefined))
  })
})

describe('the source snapshot of a comparison', () => {
  const day = (date: string) => ({ date })

  it('spans the oldest and the newest date of the competitor sources the page lists', () => {
    const listed = [day('2026-11-14'), day('2026-09-17'), day('2026-10-12')]
    expect(comparisonSnapshot({}, listed)).toEqual({ from: '2026-09-17', to: '2026-11-14' })
  })

  it('is one date when every listed source was read on the same day', () => {
    expect(comparisonSnapshot({}, [day('2026-11-14'), day('2026-11-14')])).toEqual({ from: '2026-11-14', to: '2026-11-14' })
  })

  it('follows the listed sources, not a date kept by hand in the frontmatter', () => {
    const page = { hero: { updated: '2026-09-25' } }
    expect(comparisonSnapshot(page, [day('2026-11-14')])).toEqual({ from: '2026-11-14', to: '2026-11-14' })
  })

  it('does not advance to the page modification date', () => {
    const page = { updated: '2026-11-17', hero: { updated: '2026-09-24' } }
    expect(comparisonSnapshot(page, [day('2026-09-24')])).toEqual({ from: '2026-09-24', to: '2026-09-24' })
    expect(comparisonSnapshot(page)).toEqual({ from: '2026-09-24', to: '2026-09-24' })
  })

  it('keeps the recorded re-read, then the catalog snapshot, when the page lists no competitor source', () => {
    expect(comparisonSnapshot({ hero: { updated: '2026-10-12' } }, [])).toEqual({ from: '2026-10-12', to: '2026-10-12' })
    // `updated` is the page modification date the config puts on every page: never the fallback.
    for (const page of [{}, { hero: {} }, { hero: null }, { updated: '2026-11-17' }, { updated: '2026-11-17', hero: {} }]) {
      expect(comparisonSnapshot(page)).toEqual({ from: DATA.snapshot, to: DATA.snapshot })
    }
  })

  it('reads competitor entries only: our own row never moves the line', () => {
    // Exactly one catalog entry is ours: a renamed id would let DareBay's own dates into the line.
    expect(DATA.platforms.filter((p) => p.id === OWN_ID)).toHaveLength(1)
    const source = (url: string, date: string) => ({ rate: { text: {}, source: { url, date } } })
    const own = { ...byId(OWN_ID)!, fields: source('https://darebay.com/en/help/rates', '2026-01-01') }
    const other = { ...byId('whop')!, fields: source('https://example.com/terms', '2026-11-14') }
    expect(competitorSources([own, other], DEFAULT_COLUMNS, 'en').map((s) => s.date)).toEqual(['2026-11-14'])
    expect(competitorSources([own], DEFAULT_COLUMNS, 'en')).toEqual([])
  })

  it('compares dates as text, which is their order in time only while every source date is an ISO day', () => {
    for (const platform of DATA.platforms) {
      for (const [key, field] of Object.entries(platform.fields)) {
        if (field.source) expect(field.source.date, `${platform.id}.${key}`).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      }
    }
  })
})

describe('a value shown in a page of another writing direction', () => {
  // A synthetic platform, so the rule does not depend on which languages the live data carries.
  const fixture = {
    ...byId('whop')!,
    fields: { rate: { text: { en: '$1–$2 per 1,000 views', ru: '$1–$2 за 1000 просмотров' } } },
  }

  it('falls back to English and says so', () => {
    expect(text(fixture, 'rate', 'ar')).toBe('$1–$2 per 1,000 views')
    expect(textLang(fixture, 'rate', 'ar')).toBe('en')
    expect(textLang(fixture, 'rate', 'ru')).toBe('ru')
  })

  it('is marked as a left-to-right English run inside a right-to-left page, and only there', () => {
    expect(bidiAttrs('en', 'ar')).toEqual({ lang: 'en', dir: 'ltr' })
    expect(bidiAttrs('ar', 'ar')).toEqual({})
    // Left-to-right trees keep their markup: an English fallback in a Russian table is not marked.
    expect(bidiAttrs('en', 'ru')).toEqual({})
    expect(bidiAttrs('en', 'en')).toEqual({})
  })
})

describe('a platform\'s link to our own review of it', () => {
  const reviewed = DATA.platforms.filter((p) => p.review !== undefined)
  const entryOf = (id: string) => PAGES.find((e) => e.id === id)

  it('names a page of the content manifest, never an address', () => {
    expect(reviewed.length).toBeGreaterThan(0)
    for (const p of reviewed) expect(entryOf(p.review!), `${p.id} → ${p.review}`).toBeDefined()
  })

  it('goes to the review in the reader\'s own language, and nowhere when that language has none', () => {
    for (const p of reviewed) {
      for (const { language } of LIVE_LOCALES) {
        expect(reviewPath(p, language), `${p.id} in ${language}`).toBe(pagePath(entryOf(p.review!)!, language))
      }
    }
    // A page the manifest declares in one language: its link exists there and only there.
    const vues = byId('vues')!
    const english = pagePath(entryOf(vues.review!)!, 'en')
    expect(english).not.toBeNull()
    expect(reviewPath(vues, 'en')).toBe(english)
    for (const language of ['ru', 'uk', 'ar'] as const) expect(reviewPath(vues, language), language).toBeNull()
  })

  it('is left out on the review itself, which would otherwise link to its own address', () => {
    for (const p of reviewed) {
      for (const { language } of LIVE_LOCALES) {
        const file = sourceFile(entryOf(p.review!)!, language)
        if (file === null) continue
        expect(reviewPath(p, language, file), `${p.id} on ${file}`).toBeNull()
        expect(reviewPath(p, language, 'en/earnings/best-clipping-platforms.md')).toBe(pagePath(entryOf(p.review!)!, language))
      }
    }
  })

  it('is absent for a platform we have not reviewed', () => {
    for (const p of DATA.platforms.filter((x) => x.review === undefined)) {
      for (const { language } of LIVE_LOCALES) expect(reviewPath(p, language)).toBeNull()
    }
  })

  it('names the platform in its text in every interface language', () => {
    for (const locale of LOCALES) {
      expect(LANDING_COPY[locale].review, locale).toContain('{name}')
      expect(reviewLabel(locale, 'Vues'), locale).toContain('Vues')
      expect(reviewLabel(locale, 'Vues'), locale).not.toContain('{name}')
      expect(reviewLabel(locale, 'A$&B$$'), locale).toContain('A$&B$$')
    }
  })
})
