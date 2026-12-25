import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import liveManifest from '../content-pages.json' with { type: 'json' }
import {
    APP_ROUTES,
    CONTENT_ROOT_FILES,
    HUBS,
    KNOWN_LOCALES,
    LEGACY_ROUTE_PREFIXES,
    LOCALES,
    PAGES,
    ROOT_LOCALE,
    ROOT_LOCALE_LEGACY_ALIAS,
    alternateLocalesOf,
    appLocaleOf,
    appPathFor,
    appSectionOf,
    createRegistry,
    hreflangCluster,
    hubIndexPath,
    localeOfSourcePath,
    localesOf,
    missingSources,
    pagePath,
    parseContentManifest,
    redirectMap,
    redirectTarget,
    sourceFile,
    textDirectionOf,
    xDefaultLocaleOf,
    type HubId,
    type Locale,
    type RegistryEntry,
} from './registry'

// A retired address must land the reader in the language they arrived in.
//
// WHY THIS EXISTS. Until the 2026-08 consolidation every `retired` entry was
// Russian (`/docs/ru/…`), so mapping all of them onto the RU canonical was
// invisibly correct. Collapsing six pages across all three locales added UA and
// EN addresses to the same lists, and the old one-line implementation 301'd
// `/ua/zarobitok/skilky-platiat-novachku` onto the RUSSIAN survivor. It shipped
// and was caught only by probing the live site after deploy.
//
// A cross-language redirect is worse than a 404: the reader silently loses their
// language, and the wrong page ends up answering for that locale.

const localeOfPath = (path: string): Locale => {
    for (const axis of LOCALES) {
        if (axis.prefix && (path === axis.prefix || path.startsWith(`${axis.prefix}/`))) return axis.language
    }
    return ROOT_LOCALE.language
}

// ---------------------------------------------------------------------------
// A semantic page declares the locales it HAS — at least one, and no particular
// one.
//
// WHAT CHANGED AND WHY. Until 2026-09-18 `check-registry.mjs` carried a
// `missing-root-locale` rule: every entry needed a `ru` slug, on the theory that
// the root canonical is where a page's identity lives. The founder retired that
// rule, because the pages now being written — "who pays clippers in India, in
// Pakistan, in Nigeria" — have no Russian-speaking audience, and a Russian twin
// of such a page is text written for nobody: a doorway, produced to satisfy a
// gate. That rule had no test of its own; these are its replacement, and they
// state the invariant that survived it — AT LEAST ONE locale, every declared one
// backed by a file — rather than naming a language.
//
// The rejections are exercised on in-memory manifests: a rejected entry cannot
// by definition be found in the live one. The locale axes and hub segments come
// from the real manifest so the fixtures cannot drift from production topology.
// ---------------------------------------------------------------------------

const manifestWith = (pages: unknown[]) => ({
    schemaVersion: liveManifest.schemaVersion,
    origin: liveManifest.origin,
    locales: liveManifest.locales,
    hubs: liveManifest.hubs,
    pages,
})

const EN_ONLY = {
    id: 'earnings-who-pays-clippers-in-india',
    hub: 'earnings',
    slugs: { en: 'who-pays-clippers-in-india' },
    retired: ['/en/earnings/india-clipping-rates'],
}

/** The fixture entries, after the schema gate has accepted them. */
const parsed = (pages: unknown[]): readonly RegistryEntry[] => parseContentManifest(manifestWith(pages)).pages

describe('registry: locale declaration', () => {
    it('accepts a page that declares English only', () => {
        const [entry] = parsed([EN_ONLY])
        expect(localesOf(entry)).toEqual(['en'])
        expect(pagePath(entry, 'en')).toBe('/en/earnings/who-pays-clippers-in-india')
        expect(sourceFile(entry, 'en')).toBe('en/earnings/who-pays-clippers-in-india.md')
        // No address, no file and no hreflang entry in a language it does not have.
        for (const language of ['ru', 'uk'] as const) {
            expect(pagePath(entry, language)).toBeNull()
            expect(sourceFile(entry, language)).toBeNull()
        }
    })

    it('rejects a page that declares no locale at all', () => {
        expect(() => parsed([{ ...EN_ONLY, slugs: {} }])).toThrow(/declares no locale/)
    })

    it('rejects a locale outside the declared axes', () => {
        // The axis for a language is what gives it a prefix, a directory and an
        // hreflang value. A slug under an unknown key has none of the three.
        //
        // The example used to be `ar`. Arabic is now a KNOWN language that the
        // manifest may declare (wave 3 does), so it would stop being an example
        // of an unknown key the day it ships; `fr` is unknown to the build. A
        // known language the manifest has not declared is refused the same way —
        // see "accepts an Arabic slug only on a manifest that declares the tree".
        expect(() => parsed([{ ...EN_ONLY, slugs: { fr: 'x' } }])).toThrow(/unknown key "fr"/)
    })

    it('reports a declared locale that has no source file', () => {
        const [entry] = parsed([{ id: 'x', hub: 'earnings', slugs: { ru: 'a', en: 'b' } }])
        const onDisk = new Set(['zarabotok/a.md', 'en/earnings/b.md'])
        expect(missingSources(entry, onDisk)).toEqual([])
        expect(missingSources(entry, new Set(['zarabotok/a.md']))).toEqual(['en'])
        expect(missingSources(entry, new Set())).toEqual(['ru', 'en'])
    })
})

describe('registry: a page that exists in one language', () => {
    const [enOnly] = parsed([EN_ONLY])
    // The six ru-only pages in the live manifest are the shape an EN-only page
    // has to match. Read from the manifest, not restated, so the comparison
    // cannot go stale when one of them is finally translated.
    const ruOnly = PAGES.find((entry) => localesOf(entry).length === 1 && localesOf(entry)[0] === 'ru')

    it('is its own canonical and its own x-default, exactly like the ru-only pages', () => {
        expect(ruOnly, 'no single-locale page left to compare against').toBeDefined()
        for (const entry of [enOnly, ruOnly!]) {
            const [language] = localesOf(entry)
            const self = `https://darebay.com${pagePath(entry, language)}`
            expect(xDefaultLocaleOf(entry)).toBe(language)
            expect(hreflangCluster(entry)).toEqual([
                { hreflang: language, href: self },
                { hreflang: 'x-default', href: self },
            ])
        }
    })

    it('offers no language switcher, because there is nothing to switch to', () => {
        // `localeLinks` in config.ts and `og:locale:alternate` are both this call.
        expect(alternateLocalesOf(enOnly, 'en')).toEqual([])
        expect(alternateLocalesOf(ruOnly!, 'ru')).toEqual([])
    })

    it('contributes exactly one URL, to its own locale', () => {
        // The sitemap (via VitePress), llms.txt and the dist gates all enumerate
        // `pagePath(entry, locale)` over `localesOf(entry)`; this is that set.
        const urls = LOCALES.map((axis) => [axis.language, pagePath(enOnly, axis.language)] as const)
        expect(urls.filter(([, path]) => path !== null)).toEqual([
            ['en', '/en/earnings/who-pays-clippers-in-india'],
        ])
    })

    it('still redirects its retired addresses instead of dropping them', () => {
        // The old implementation looked up the RU canonical first and skipped the
        // whole entry when there was none — every retired address of a page
        // without a Russian version silently became a 404.
        expect(redirectTarget(enOnly, '/en/earnings/india-clipping-rates')).toBe(
            '/en/earnings/who-pays-clippers-in-india',
        )
        // A retired address in a language this page does not have lands on its
        // x-default: a live page beats a dead address.
        expect(redirectTarget(enOnly, '/zarabotok/staryy-adres')).toBe('/en/earnings/who-pays-clippers-in-india')
    })
})

describe('redirectMap locale integrity', () => {
    const map = redirectMap()

    it('never sends a reader across languages', () => {
        // The ONE legal crossing: the survivor has no page in the source language
        // at all, so its x-default version is the only live address there is.
        //
        // That used to read "the root canonical", which was the same sentence
        // while every page had a Russian version. Since 2026-09-18 a survivor may
        // be EN-only, and then the only address it has is the English one — so the
        // rule is stated against `xDefaultLocaleOf`, which is what `redirectTarget`
        // actually falls back to.
        const illegal = Object.entries(map)
            .filter(([from, to]) => localeOfPath(from) !== localeOfPath(to))
            .filter(([from, to]) => {
                const survivor = PAGES.find((entry) =>
                    LOCALES.some((axis) => pagePath(entry, axis.language) === to),
                )
                if (!survivor) return true
                const language = localeOfPath(from)
                if (pagePath(survivor, language) !== null) return true
                return to !== pagePath(survivor, xDefaultLocaleOf(survivor))
            })
            .map(([from, to]) => `${from} -> ${to}`)

        expect(illegal).toEqual([])
    })

    it('keeps every localized retired address inside its own hub tree', () => {
        for (const [from, to] of Object.entries(map)) {
            const language = localeOfPath(from)
            if (language === ROOT_LOCALE.language) continue
            const axis = LOCALES.find((candidate) => candidate.language === language)
            expect(axis, `unknown locale for ${from}`).toBeDefined()
            // A UA address may only resolve to a UA address, or leave its tree
            // for the one address a survivor without Ukrainian still has.
            const survivor = PAGES.find((entry) => LOCALES.some((a) => pagePath(entry, a.language) === to))
            expect(
                to.startsWith(`${axis!.prefix}/`) ||
                    (survivor !== undefined && to === pagePath(survivor, xDefaultLocaleOf(survivor))),
                `${from} -> ${to} escapes its locale tree`,
            ).toBe(true)
        }
    })

    it('resolves the collapsed earnings pages within each locale', () => {
        // Regression guard with the exact addresses that shipped wrong.
        const cases: Array<[string, string]> = [
            ['/ua/zarobitok/skilky-platiat-novachku', '/ua/zarobitok/skilky-mozhna-zarobyty-na-narizkakh'],
            ['/ua/zarobitok/porih-perehliadiv-dlia-vyplaty', '/ua/zarobitok/yak-pratsiuie-oplata-za-perehliady'],
            ['/en/earnings/view-threshold', '/en/earnings/how-pay-per-view-works'],
            ['/en/earnings/beginner-rates', '/en/earnings/how-much-clipping-pays'],
            ['/zarabotok/skolko-platyat-novichku', '/zarabotok/skolko-mozhno-zarabotat-na-narezkah'],
        ]
        for (const [from, expected] of cases) expect(map[from]).toBe(expected)
    })

    it('points every target at a live address, never at another redirect', () => {
        const sources = new Set(Object.keys(map))
        for (const [from, to] of Object.entries(map)) {
            expect(sources.has(to), `${from} -> ${to} chains onward`).toBe(false)
        }
    })

    it('covers the three trees that have moved addresses, so the guard cannot pass vacuously', () => {
        // Russian, Ukrainian and English are the trees whose addresses were ever retired. A tree
        // that opens later (Arabic) starts with nothing to redirect, so "every declared tree" would
        // turn this guard red the day a new language ships — without any redirect being wrong.
        const covered = new Set(Object.keys(map).map(localeOfPath))
        for (const language of ['ru', 'uk', 'en'] as const) expect(covered.has(language)).toBe(true)
        expect(Object.keys(HUBS).length).toBeGreaterThan(0)
    })
})

// `/<hub>/index` is the file VitePress writes the hub to, not an address the
// site ever meant to answer. The container's `try_files $uri $uri/ $uri.html`
// fallback resolved the extensionless file name anyway and served the hub with
// 200 plus a canonical pointing at `/<hub>/` — fifteen crawlable duplicates,
// one per hub per locale, all discovered on the live site rather than here.
//
// A redirect is a public contract, so the rule is asserted against the SHIPPED
// redirects.conf: the failure this has to catch is a registry that grew a hub
// and an artifact nobody regenerated, and importing the generator's own source
// would hide exactly that.
describe('hub index duplicates', () => {
    const conf = readFileSync(new URL('../../redirects.conf', import.meta.url), 'utf8')
    const hubs = PAGES.flatMap((entry) =>
        LOCALES.filter((axis) => entry.slugs[axis.language] === '').map((axis) => pagePath(entry, axis.language)!),
    )

    it('retires the file name of every hub in every locale', () => {
        // Not vacuous: every hub has its index in the root tree, and every tree has its home, the
        // earnings hub. The count is NOT hubs × locales: a tree may open with one section (Arabic
        // starts with earnings alone), and a hub with no index in a language has no file name to
        // retire there.
        for (const hub of Object.keys(HUBS) as HubId[]) expect(hubs).toContain(hubIndexPath(hub, ROOT_LOCALE.language))
        for (const axis of LOCALES) expect(hubs).toContain(hubIndexPath('earnings', axis.language))
        for (const hub of hubs) {
            expect(conf).toContain(`location = ${hub}index { return 301 ${hub}$is_args$args; }`)
        }
    })

    it('leaves the neighbouring spellings alone', () => {
        // `/<hub>/index.html` is answered by the clean-url regex in nginx.conf and
        // `/<hub>/index/` is a deliberate 404. An exact `=` rule for either one here
        // would take that decision away from the file that documents it.
        for (const hub of hubs) {
            expect(conf).not.toContain(`location = ${hub}index.html`)
            expect(conf).not.toContain(`location = ${hub}index/`)
        }
    })

    it('hops onto a hub that exists, never onto a 404', () => {
        const live = new Set(
            PAGES.flatMap((entry) => LOCALES.map((axis) => pagePath(entry, axis.language)).filter(Boolean)),
        )
        const emitted = [...conf.matchAll(/location = (\S+)index \{ return 301 (\S+)\$is_args/g)]
        const ofLiveHubs = emitted.filter(([, source]) => hubs.includes(source))
        expect(ofLiveHubs.length).toBe(hubs.length)
        for (const [, source, target] of ofLiveHubs) {
            expect(source).toBe(target)
            expect(live.has(target), `${target} is not a live address`).toBe(true)
        }
        // Every other `<dir>index` in the file is the file name of a RETIRED directory (a legacy
        // spelling derived in registry.ts, e.g. `/docs/ru/faq/index`, a GSC 404): it lands exactly
        // where its directory lands (a live page, or the application route an orphan names), and
        // never on a live hub's file name.
        const map = redirectMap()
        for (const [, source, target] of emitted.filter(([, source]) => !hubs.includes(source))) {
            expect(map[source], `${source}index`).toBe(target)
            expect(live.has(target) || APP_ROUTES.includes(target), `${source}index -> ${target} is not live`).toBe(true)
        }
    })
})

// The old `/docs/` tree had its own sitemap. robots.txt stopped naming it on
// 2026-08-04, but crawlers keep sitemap addresses: GPTBot asked for it on 14 of
// the 15 days of the 2026-09-18 nginx baseline and got a 404 each time. Asserted
// against the SHIPPED redirects.conf for the same reason as the hub rule above.
describe('retired docs sitemap', () => {
    const conf = readFileSync(new URL('../../redirects.conf', import.meta.url), 'utf8')

    it('hops once onto the sitemap that replaced it, which this container still serves', () => {
        expect(redirectMap()['/docs/sitemap.xml']).toBe('/sitemap-content.xml')
        expect(CONTENT_ROOT_FILES).toContain('/sitemap-content.xml')
        expect(conf).toContain('location = /docs/sitemap.xml { return 301 /sitemap-content.xml$is_args$args; }')
    })

    it('gets no .html twin: a file was only ever served under its own name', () => {
        expect(conf).not.toContain('location = /docs/sitemap.xml.html')
        // Page addresses keep theirs.
        expect(conf).toContain('location = /docs/faq/fees.html {')
    })

    it('gets no base-less twin either: /sitemap.xml belongs to the application', () => {
        expect(redirectMap()['/sitemap.xml']).toBeUndefined()
        expect(conf).not.toContain('location = /sitemap.xml ')
    })
})

// ---------------------------------------------------------------------------
// Legacy spellings of content addresses.
//
// WHY THIS EXISTS. GSC (2026-09-23) reported `/faq/fees` and
// `/ru/faq/illegal-content` as soft 404s and a dozen more `/faq/*`,
// `/getting-started/*`, `/ru/<hub>/*` and `/docs/ru/faq/index` addresses as 404s
// or two-hop chains. Every one of them is another SPELLING of an address the
// registry already knew: the base-less twin of a `/docs/...` source (VitePress
// inlined nav and sidebar links without the base while base was '/docs/'), the
// root tree under its legacy `/ru` alias, or a directory's file name. The
// registry derives those spellings and the host prefixes that route them here;
// these tests hold the addresses that were actually reported, the rules that
// produce them, and the refusals that keep a derived rule from ever shadowing a
// live page.
// ---------------------------------------------------------------------------

describe('legacy spellings of content addresses', () => {
    const map = redirectMap()
    const live = new Set(PAGES.flatMap((entry) => localesOf(entry).map((language) => pagePath(entry, language)!)))

    it('lands every reported spelling on its page in one hop', () => {
        const cases: Array<[string, string]> = [
            ['/faq/fees', '/pomoshch/kakaya-komissiya'],
            ['/faq/', '/pomoshch/'],
            ['/getting-started/submit-a-work', '/pomoshch/kak-otpravit-rabotu'],
            ['/ru/faq/illegal-content', '/pomoshch/zapreshchennyy-kontent'],
            ['/ru/kak-rabotaet/', '/earn'],
            ['/ru/blog/', '/zarabotok/'],
            ['/ru/o-proekte', '/o-proekte/'],
            ['/ru/zarabotok', '/zarabotok/'],
            ['/ru/zarabotok/porog-prosmotrov-dlya-vyplaty', '/zarabotok/kak-rabotaet-oplata-za-prosmotry'],
            ['/ru/zarabotok/rabota-narezchikom', '/zarabotok/rabota-narezchikom'],
            ['/docs/ru/faq/index', '/pomoshch/'],
        ]
        for (const [from, to] of cases) expect(map[from], from).toBe(to)
        for (const [from, to] of cases) expect(map[to], `${from} -> ${to} chains onward`).toBeUndefined()
    })

    it('never claims a live page, the application home or a root file', () => {
        for (const path of ['/', '/ru', '/ru/', '/legal/', '/legal/terms', '/legal/privacy', '/sitemap.xml']) {
            expect(map[path], path).toBeUndefined()
        }
        // A root-level leaf of the old tree keeps its /docs spelling only: its bare twin would take
        // a whole root address from the application for a spelling nobody holds.
        expect(map['/docs/skolko-platyat-novichku']).toBeDefined()
        expect(map['/skolko-platyat-novichku']).toBeUndefined()
        for (const from of Object.keys(map)) expect(live.has(from), `${from} is a live page`).toBe(false)
    })

    it('gives every retired /docs directory address its base-less twin, onto the same target', () => {
        for (const [from, to] of Object.entries(map)) {
            // `<dir>index` names are themselves derived (rule c); their twins come from the twin
            // directory (`/faq/index` from `/faq/`), not from a second pass over the file names.
            if (!from.startsWith('/docs/') || from.endsWith('/index')) continue
            const twin = from.slice('/docs'.length)
            if (!twin.slice(1).includes('/') || /\.[A-Za-z0-9]+$/.test(twin)) continue
            if (twin === `${ROOT_LOCALE_LEGACY_ALIAS}/`) continue
            // `/legal/*` is served identically in both trees: the twin IS the page.
            if (twin === to) expect(live.has(twin), twin).toBe(true)
            else expect(map[twin], twin).toBe(to)
        }
    })

    it('answers every root-tree page and root-tree retired address under the /ru alias', () => {
        for (const entry of PAGES) {
            const path = pagePath(entry, ROOT_LOCALE.language)
            if (path === null) continue
            expect(map[`${ROOT_LOCALE_LEGACY_ALIAS}${path}`], path).toBe(path)
            if (path.endsWith('/')) expect(map[`${ROOT_LOCALE_LEGACY_ALIAS}${path.slice(0, -1)}`], path).toBe(path)
        }
        for (const [from, to] of Object.entries(map)) {
            if (!from.startsWith('/zarabotok/')) continue
            expect(map[`${ROOT_LOCALE_LEGACY_ALIAS}${from}`], from).toBe(to)
        }
    })

    it('routes exactly the prefixes its sources need, and no application segment', () => {
        // Each prefix is taken away from the application by the host snippet. A new one appearing
        // here is a routing decision, so the list is spelled out rather than derived again.
        expect(LEGACY_ROUTE_PREFIXES).toEqual([
            '/faq',
            '/getting-started',
            '/platformy',
            // Publisher entry aliases are content-owned; application routes stay outside.
            '/products',
            '/ru/blog',
            '/ru/brendam',
            '/ru/faq',
            '/ru/getting-started',
            '/ru/instrumenty',
            '/ru/kak-rabotaet',
            '/ru/kontent-zavod',
            '/ru/legal',
            '/ru/o-proekte',
            '/ru/platformy',
            '/ru/pomoshch',
            '/ru/products',
            '/ru/zarabotok',
        ])
        const sources = Object.keys(map)
        for (const prefix of LEGACY_ROUTE_PREFIXES) {
            expect(
                sources.some((from) => from === prefix || from.startsWith(`${prefix}/`)),
                `${prefix} owns no source`,
            ).toBe(true)
        }
        // `/kak-rabotaet/` never existed on this site and stays the application's 404
        // (coordinator decision 2026-09-23 #6): no source, so no prefix.
        expect(sources.some((from) => from.startsWith('/kak-rabotaet'))).toBe(false)
    })

    it('ships one exact rule per spelling, the slash form of a leaf included', () => {
        const conf = readFileSync(new URL('../../redirects.conf', import.meta.url), 'utf8')
        const args = [...conf.matchAll(/^location = (\S+) \{/gm)].map((match) => match[1])
        // A duplicate exact location is a hard nginx error: the container would not boot.
        expect(args.length).toBe(new Set(args).size)
        for (const from of Object.keys(map)) expect(args, from).toContain(from)
        // Once `/ru/zarabotok/` is routed here, its leaves' slash spelling must still land in one
        // hop: the container's @slash_ru handler would look for a file that does not exist.
        expect(conf).toContain(
            'location = /ru/zarabotok/rabota-narezchikom/ { return 301 /zarabotok/rabota-narezchikom$is_args$args; }',
        )
        expect(conf).toContain('location = /faq/fees/ { return 301 /pomoshch/kakaya-komissiya$is_args$args; }')
        expect(conf).toContain('location = /ru/o-proekte { return 301 /o-proekte/$is_args$args; }')
        expect(conf).toContain('location = /ru/o-proekte/ { return 301 /o-proekte/$is_args$args; }')
        // A file name with a slash was never an address.
        expect(conf).not.toContain('location = /docs/ru/faq/index/ ')
        for (const target of live) expect(args, `${target} is live`).not.toContain(target)
    })

    it('ships every rule with the target the registry names today', () => {
        // The image copies the COMMITTED redirects.conf (Dockerfile `COPY redirects.conf`): the copy
        // `docs:build` regenerates stays in the build stage. A registry change merged without
        // `npm run gen:redirects` would ship yesterday's targets, and a check on the source
        // arguments alone lets that through. So every rule is traced back to the address it spells
        // (the source itself, its `.html`, slash or bare form, or a live hub's file name) and must
        // carry that address's target from the registry as it is now.
        const conf = readFileSync(new URL('../../redirects.conf', import.meta.url), 'utf8')
        const rules = [...conf.matchAll(/^location = (\S+) \{ return 301 (\S+)\$is_args\$args; \}$/gm)]
        expect(rules.length).toBe([...conf.matchAll(/^location /gm)].length)
        const hubOf = (from: string) => (from.endsWith('/index') ? from.slice(0, -'index'.length) : '')
        const spelled = (from: string): string | undefined =>
            map[from] ??
            (live.has(hubOf(from)) ? hubOf(from) : undefined) ??
            (from.endsWith('.html') ? map[from.slice(0, -'.html'.length)] : undefined) ??
            (from.endsWith('/') ? map[from.slice(0, -1)] : map[`${from}/`])
        for (const [, from, to] of rules) expect(to, from).toBe(spelled(from))
    })

    // The refusals, on in-memory manifests: the live one by definition contains no collision.
    const withRetired = (extra: string) => {
        const helpHub = PAGES.find((page) => page.hub === 'help' && page.slugs.ru === '')!
        return manifestWith(
            PAGES.map((page) => (page.id === helpHub.id ? { ...page, retired: [...(page.retired ?? []), extra] } : page)),
        )
    }

    it('refuses a derived spelling that would shadow a live page', () => {
        // `/docs/zarabotok/rabota-narezchikom` retired onto the help hub would derive the twin
        // `/zarabotok/rabota-narezchikom`, which is a live page of its own.
        expect(() => createRegistry(withRetired('/docs/zarabotok/rabota-narezchikom'))).toThrow(
            /would shadow the live page/,
        )
    })

    it('refuses a derived spelling that already redirects somewhere else', () => {
        expect(() => createRegistry(withRetired('/docs/zarabotok/porog-prosmotrov-dlya-vyplaty'))).toThrow(
            /already redirects to \/zarabotok\/kak-rabotaet-oplata-za-prosmotry/,
        )
    })
})

// ---------------------------------------------------------------------------
// A tree the live manifest has not declared yet: Arabic.
//
// Everything a new tree needs is prepared in code before its first page ships
// (its shape in `LOCALE_SHAPES`, its interface copy, its right-to-left layout),
// and declaring it in docs/content-pages.json is the whole switch. These tests
// hold the registry half of that promise on an in-memory manifest that declares
// `ar` — the live instance cannot, because in the live manifest Arabic has no
// address yet. Axes, hub segments and the translated entries are read from the
// live manifest, so the fixture cannot drift from production topology.
//
// The live manifest is PROJECTED onto the trees a fixture is about (`TREES`):
// the three that are always declared, plus the one under test. A tree declared
// later — Spanish, 2026-10-29 — would otherwise walk into every Arabic fixture
// the day it ships and change clusters and switchers that are not about it.
// ---------------------------------------------------------------------------

/** The trees every manifest declares (`MANDATORY_LOCALES` in registry.ts). */
const BASE_TREES = ['ru', 'uk', 'en']
const onlyTrees = <T extends Record<string, unknown>>(record: T, trees: readonly string[]) =>
    Object.fromEntries(Object.entries(record).filter(([language]) => trees.includes(language)))
/** The live axes and hub segments of `trees` only. */
const projectedTrees = (trees: readonly string[]) => ({
    locales: onlyTrees(liveManifest.locales, trees),
    hubs: Object.fromEntries(
        Object.entries(liveManifest.hubs).map(([hub, segments]) => [hub, onlyTrees(segments as Record<string, string>, trees)]),
    ) as Record<string, Record<string, string>>,
})
/** A live entry with only the slugs of `trees`, plus `extra`. */
const liveEntry = (id: string, trees: readonly string[], extra: Record<string, string> = {}) => {
    const entry = PAGES.find((page) => page.id === id)
    if (!entry) throw new Error(`fixture: ${id} is not in the live manifest`)
    return { ...entry, slugs: { ...onlyTrees(entry.slugs, trees), ...extra } }
}

const AR_AXIS = { prefix: '/ar', vitepressKey: 'ar' }
/** Arabic hub segments: the English ones, under `/ar` (Latin slugs, no transliteration). */
const arabicHubs = Object.fromEntries(
    Object.entries(projectedTrees(BASE_TREES).hubs).map(([hub, segments]) => [hub, { ...segments, ar: segments.en }]),
)
const withArabic = (pages: unknown[]) => ({
    ...manifestWith(pages),
    locales: { ...projectedTrees(BASE_TREES).locales, ar: AR_AXIS },
    hubs: arabicHubs,
})
/** The same manifest with the Arabic tree NOT declared, whatever the live one says by then. */
const withoutArabic = (pages: unknown[]) => ({ ...manifestWith(pages), ...projectedTrees(BASE_TREES) })
/** A live entry without its Arabic slug, for a manifest that does not declare the tree. */
const untranslated = (id: string) => liveEntry(id, BASE_TREES)
/** A live entry with an Arabic slug added — the shape of a wave-3 translation. */
const translated = (id: string, arabicSlug?: string) => {
    const entry = liveEntry(id, BASE_TREES)
    return { ...entry, slugs: { ...entry.slugs, ar: arabicSlug ?? entry.slugs.en! } }
}

const AR_ONLY = {
    id: 'earnings-clipping-in-the-gulf',
    hub: 'earnings',
    slugs: { ar: 'clipping-in-the-gulf' },
    retired: ['/ar/earnings/gulf-clipping'],
}
const EN_AND_AR = {
    id: 'clipping-platforms-egypt-mena',
    hub: 'earnings',
    slugs: {
        en: 'clipping-platforms-that-pay-in-egypt-and-arab-countries',
        ar: 'clipping-platforms-that-pay-in-egypt-and-arab-countries',
    },
}

describe('registry: the Arabic tree, declared', () => {
    // The About hub keeps no Arabic index: the Arabic fact card lives in a section that has not
    // opened in Arabic, exactly the wave-3 shape.
    const aboutHub = untranslated('about-hub')
    const arabic = createRegistry(
        withArabic([translated('earnings-hub', ''), aboutHub, translated('darebay-at-a-glance'), AR_ONLY, EN_AND_AR]),
    )
    const byId = (id: string) => arabic.PAGES.find((page) => page.id === id)!
    const glance = byId('darebay-at-a-glance')
    const arOnly = byId(AR_ONLY.id)
    const egypt = byId(EN_AND_AR.id)
    const abs = (path: string) => `https://darebay.com${path}`

    it('appends Arabic after the existing trees, right to left, with its own prefix and directory', () => {
        expect(arabic.LOCALES.map((axis) => axis.language)).toEqual(['ru', 'uk', 'en', 'ar'])
        expect(arabic.LOCALES.at(-1)).toEqual({ language: 'ar', prefix: '/ar', vitepressKey: 'ar', dir: 'rtl' })
        expect(arabic.ROOT_LOCALE.language).toBe('ru')
        for (const axis of arabic.LOCALES.slice(0, 3)) expect(axis.dir).toBe('ltr')
    })

    it('gives a translated page its Arabic address, source file and a symmetric cluster', () => {
        expect(arabic.pagePath(glance, 'ar')).toBe('/ar/about/darebay-at-a-glance')
        expect(arabic.sourceFile(glance, 'ar')).toBe('ar/about/darebay-at-a-glance.md')
        const cluster = [
            { hreflang: 'ru', href: abs('/o-proekte/darebay-v-tsifrakh') },
            { hreflang: 'uk', href: abs('/ua/pro-proekt/darebay-u-tsyfrakh') },
            { hreflang: 'en', href: abs('/en/about/darebay-at-a-glance') },
            { hreflang: 'ar', href: abs('/ar/about/darebay-at-a-glance') },
            // x-default stays English: the Arabic version does not move it.
            { hreflang: 'x-default', href: abs('/en/about/darebay-at-a-glance') },
        ]
        // One cluster per page, printed identically on every version of it — the English page now
        // names the Arabic one, and the Arabic one names the English one back.
        expect(arabic.hreflangCluster(glance)).toEqual(cluster)
        expect(arabic.alternateLocalesOf(glance, 'ar')).toEqual(['ru', 'uk', 'en'])
        expect(arabic.alternateLocalesOf(glance, 'en')).toEqual(['ru', 'uk', 'ar'])
    })

    it('makes an Arabic-only page its own canonical and its own x-default', () => {
        const self = abs('/ar/earnings/clipping-in-the-gulf')
        expect(arabic.localesOf(arOnly)).toEqual(['ar'])
        expect(arabic.xDefaultLocaleOf(arOnly)).toBe('ar')
        expect(arabic.hreflangCluster(arOnly)).toEqual([
            { hreflang: 'ar', href: self },
            { hreflang: 'x-default', href: self },
        ])
        expect(arabic.alternateLocalesOf(arOnly, 'ar')).toEqual([])
        for (const language of ['ru', 'uk', 'en'] as const) expect(arabic.pagePath(arOnly, language)).toBeNull()
    })

    it('points x-default of an English and Arabic page at the English version', () => {
        expect(arabic.xDefaultLocaleOf(egypt)).toBe('en')
        expect(arabic.hreflangCluster(egypt)).toEqual([
            { hreflang: 'en', href: abs('/en/earnings/clipping-platforms-that-pay-in-egypt-and-arab-countries') },
            { hreflang: 'ar', href: abs('/ar/earnings/clipping-platforms-that-pay-in-egypt-and-arab-countries') },
            { hreflang: 'x-default', href: abs('/en/earnings/clipping-platforms-that-pay-in-egypt-and-arab-countries') },
        ])
    })

    it('routes only the Arabic hubs that have pages, and none before the tree is declared', () => {
        expect(arabic.CONTENT_SEGMENTS.filter((segment) => segment.startsWith('ar/'))).toEqual([
            'ar/earnings',
            'ar/about',
        ])
        const dark = createRegistry(withoutArabic([untranslated('earnings-hub')]))
        expect(dark.CONTENT_SEGMENTS.some((segment) => segment.startsWith('ar/'))).toBe(false)
    })

    it('offers a section only where its index exists in the language', () => {
        expect(arabic.hubIndexPath('earnings', 'ar')).toBe('/ar/earnings/')
        expect(arabic.hubIndexPath('about', 'ar')).toBeNull()
        expect(arabic.hubIndexPath('about', 'en')).toBe('/en/about/')
    })

    it('keeps retired Arabic addresses in Arabic, and lands a foreign one on the page itself', () => {
        expect(arabic.redirectTarget(arOnly, '/ar/earnings/gulf-clipping')).toBe('/ar/earnings/clipping-in-the-gulf')
        // No Russian version and no English one: x-default is the Arabic page.
        expect(arabic.redirectTarget(arOnly, '/zarabotok/staryy-adres')).toBe('/ar/earnings/clipping-in-the-gulf')
        expect(arabic.redirectMap()['/ar/earnings/gulf-clipping']).toBe('/ar/earnings/clipping-in-the-gulf')
    })

    it('rescues a link to an untranslated Arabic sibling onto the Arabic hub, where there is one', () => {
        expect(arabic.resolveLocalizedLink('/ar/earnings/how-much-clipping-pays#rates')).toBe('/ar/earnings/#rates')
        // No Arabic About index: left as written, so the dead-link check still catches it.
        expect(arabic.resolveLocalizedLink('/ar/about/is-darebay-legit')).toBe('/ar/about/is-darebay-legit')
        expect(arabic.resolveLocalizedLink('/ar/about/darebay-at-a-glance')).toBe('/ar/about/darebay-at-a-glance')
    })
})

describe('registry: product links from the Arabic tree lead into the English application', () => {
    const arabic = createRegistry(withArabic([translated('earnings-hub', '')]))

    it('names English as the application tree of an Arabic reader, and each tree its own otherwise', () => {
        expect(appLocaleOf('ar')).toBe('en')
        for (const language of ['ru', 'uk', 'en'] as const) expect(appLocaleOf(language)).toBe(language)
        expect(appPathFor('ar', 'tasks')).toBe('/en/tasks')
        expect(appPathFor('ar', 'for-business')).toBe('/en/for-business')
        expect(appPathFor('ar', '')).toBe('/en')
        expect(appPathFor('ru', '')).toBe('/')
        expect(appPathFor('uk', 'tasks')).toBe('/ua/tasks')
    })

    it('rewrites an application link written under /ar onto the English route, anchor and query kept', () => {
        expect(arabic.appLinkTarget('/ar/tasks')).toBe('/en/tasks')
        expect(arabic.appLinkTarget('/ar/earn/clips?from=docs#top')).toBe('/en/earn/clips?from=docs#top')
        expect(arabic.resolveLocalizedLink('/ar/tasks')).toBe('/en/tasks')
        expect(arabic.resolveLocalizedLink('/ar/for-business#launch')).toBe('/en/for-business#launch')
    })

    it('leaves every other link alone', () => {
        // Already an application address, in a tree the application serves.
        expect(arabic.appLinkTarget('/en/tasks')).toBeNull()
        expect(arabic.appLinkTarget('/ua/tasks')).toBeNull()
        expect(arabic.resolveLocalizedLink('/en/tasks')).toBe('/en/tasks')
        // An Arabic content address, and something that is neither.
        expect(arabic.appLinkTarget('/ar/earnings/')).toBeNull()
        expect(arabic.appLinkTarget('/ar/nothing-here')).toBeNull()
        expect(arabic.appLinkTarget('https://darebay.com/ar/tasks')).toBeNull()
    })

    // The live allowance is no longer compared with the three-tree one: a tree with an application
    // tree of its own (Spanish, 2026-10-29) adds its routes the day it is declared. What Arabic must
    // never do is add any.
    it('adds no application routes: declaring Arabic leaves the dead-link allowance as it was', () => {
        const dark = createRegistry(withoutArabic([untranslated('earnings-hub')]))
        expect(arabic.APP_ROUTES).toEqual(dark.APP_ROUTES)
        expect(APP_ROUTES.some((route) => route.startsWith('/ar/'))).toBe(false)
    })

    it('has nothing to rewrite while the tree is not declared', () => {
        const dark = createRegistry(withoutArabic([untranslated('earnings-hub')]))
        expect(dark.appLinkTarget('/ar/tasks')).toBeNull()
        expect(dark.resolveLocalizedLink('/ar/tasks')).toBe('/ar/tasks')
    })
})

describe('registry: reading an application address back (appSectionOf)', () => {
    it('is the inverse of appPathFor for every docs language and section', () => {
        // Every route the dead-link allowance knows reads back as a section...
        const sections = APP_ROUTES.map((route) => appSectionOf(route))
        expect(sections).not.toContain(null)
        // ...and that section, written for any language, reads back as itself.
        for (const language of KNOWN_LOCALES) {
            for (const section of new Set(sections)) expect(appSectionOf(appPathFor(language, section!))).toBe(section)
            expect(appSectionOf(appPathFor(language, ''))).toBe('')
        }
    })

    it('tolerates one trailing slash, a query and a fragment', () => {
        expect(appSectionOf('/en/')).toBe('')
        expect(appSectionOf('/ua/tasks/')).toBe('tasks')
        expect(appSectionOf('/tasks?type=clips#list')).toBe('tasks')
    })

    it('knows no other address', () => {
        // A docs page, a tree the application has but the docs do not route to, an Arabic path.
        expect(appSectionOf('/o-proekte/darebay-v-tsifrakh')).toBeNull()
        expect(appSectionOf('/en/earnings/')).toBeNull()
        expect(appSectionOf('/pl/tasks')).toBeNull()
        expect(appSectionOf('/ar/tasks')).toBeNull()
        expect(appSectionOf('/tasks/some-task')).toBeNull()
    })
})

describe('registry: declaring a tree is validated before anything is derived', () => {
    // Spanish joined the known languages on 2026-10-29, appended so that no published order moves.
    it('knows Arabic without the live manifest declaring it', () => {
        expect(KNOWN_LOCALES).toEqual(['ru', 'uk', 'en', 'ar', 'es', 'id'])
        expect(textDirectionOf('ar')).toBe('rtl')
        expect(localeOfSourcePath('ar/earnings/x.md')).toBe('ar')
        expect(localeOfSourcePath('arabic/x.md')).toBe('ru')
    })

    it('holds the Arabic axis to its stable shape', () => {
        expect(() => parseContentManifest({ ...withArabic([]), pages: [EN_ONLY], locales: { ...projectedTrees(BASE_TREES).locales, ar: { prefix: '/arabic', vitepressKey: 'ar' } } })).toThrow(
            /manifest\.locales\.ar violates the stable locale axis/,
        )
    })

    it('requires an Arabic hub segment for every hub once the tree is declared, and refuses one before', () => {
        const withoutSegment = { ...withArabic([EN_ONLY]), hubs: { ...arabicHubs, help: withoutArabic([]).hubs.help } }
        expect(() => parseContentManifest(withoutSegment)).toThrow(/manifest\.hubs\.help is missing "ar"/)
        expect(() => parseContentManifest({ ...withoutArabic([EN_ONLY]), hubs: arabicHubs })).toThrow(/unknown key "ar"/)
    })

    it('never lets the manifest drop a live tree or declare an unknown one', () => {
        const { uk: _dropped, ...withoutUkrainian } = liveManifest.locales
        expect(() => parseContentManifest({ ...manifestWith([EN_ONLY]), locales: withoutUkrainian })).toThrow(/missing "uk"/)
        expect(() =>
            parseContentManifest({ ...manifestWith([EN_ONLY]), locales: { ...liveManifest.locales, fr: { prefix: '/fr', vitepressKey: 'fr' } } }),
        ).toThrow(/unknown key "fr"/)
    })

    it('accepts an Arabic slug only on a manifest that declares the tree', () => {
        expect(() => parseContentManifest(withArabic([AR_ONLY]))).not.toThrow()
        expect(() => parseContentManifest(withoutArabic([AR_ONLY]))).toThrow(/unknown key "ar"/)
    })
})

// ---------------------------------------------------------------------------
// The Spanish tree (2026-10-29): one tree for Spain and Latin America.
//
// Two things set it apart from Arabic, and both are held here on in-memory
// manifests (projected like the Arabic ones, so they read the same before and
// after the live manifest declares Spanish): its hub segments are Spanish words
// rather than the English ones, and the application has a Spanish tree of its
// own under the same `/es` prefix, so a Spanish page's product links stay in
// Spanish — `/es/tasks`, never the English catalogue Arabic readers are sent to.
// ---------------------------------------------------------------------------

const SPANISH_TREES = [...BASE_TREES, 'ar']
const ES_AXIS = { prefix: '/es', vitepressKey: 'es' }
/** The Spanish hub segments: ASCII Spanish words, the accents of «sobre», «contenido» dropped. */
const SPANISH_SEGMENTS: Record<string, string> = {
    earnings: 'ganar-dinero',
    brands: 'para-marcas',
    help: 'ayuda',
    farm: 'granja-de-contenido',
    tools: 'herramientas',
    about: 'sobre-darebay',
    legal: 'legal',
}
const spanishHubs = Object.fromEntries(
    Object.entries(projectedTrees(SPANISH_TREES).hubs).map(([hub, segments]) => [hub, { ...segments, es: SPANISH_SEGMENTS[hub] }]),
)
const withSpanish = (pages: unknown[]) => ({
    ...manifestWith(pages),
    locales: { ...projectedTrees(SPANISH_TREES).locales, es: ES_AXIS },
    hubs: spanishHubs,
})
const withoutSpanish = (pages: unknown[]) => ({ ...manifestWith(pages), ...projectedTrees(SPANISH_TREES) })
/** A live entry in the trees that existed before Spanish, with a Spanish slug added. */
const inSpanish = (id: string, slug: string) => liveEntry(id, SPANISH_TREES, { es: slug })

describe('registry: the Spanish tree, declared', () => {
    const spanish = createRegistry(
        withSpanish([
            inSpanish('earnings-hub', ''),
            inSpanish('earnings-how-much-total', 'cuanto-se-gana-haciendo-clips'),
            inSpanish('help-quick-start', 'inicio-rapido'),
            inSpanish('darebay-at-a-glance', 'darebay-en-cifras'),
            liveEntry('about-hub', SPANISH_TREES),
            liveEntry('earnings-ppv-mechanics', SPANISH_TREES),
        ]),
    )
    const byId = (id: string) => spanish.PAGES.find((page) => page.id === id)!
    const glance = byId('darebay-at-a-glance')
    const abs = (path: string) => `https://darebay.com${path}`

    it('appends Spanish after every existing tree, left to right, with its own prefix and directory', () => {
        expect(spanish.LOCALES.map((axis) => axis.language)).toEqual(['ru', 'uk', 'en', 'ar', 'es'])
        expect(spanish.LOCALES.at(-1)).toEqual({ language: 'es', prefix: '/es', vitepressKey: 'es', dir: 'ltr' })
        expect(textDirectionOf('es')).toBe('ltr')
        expect(localeOfSourcePath('es/ganar-dinero/x.md')).toBe('es')
        expect(localeOfSourcePath('espanol/x.md')).toBe('ru')
    })

    it('addresses a page under its Spanish hub segment, and keeps x-default English', () => {
        expect(spanish.pagePath(glance, 'es')).toBe('/es/sobre-darebay/darebay-en-cifras')
        expect(spanish.sourceFile(glance, 'es')).toBe('es/sobre-darebay/darebay-en-cifras.md')
        expect(spanish.hubIndexPath('earnings', 'es')).toBe('/es/ganar-dinero/')
        expect(spanish.hubIndexPath('about', 'es')).toBeNull()
        expect(spanish.hreflangCluster(glance)).toEqual([
            { hreflang: 'ru', href: abs('/o-proekte/darebay-v-tsifrakh') },
            { hreflang: 'uk', href: abs('/ua/pro-proekt/darebay-u-tsyfrakh') },
            { hreflang: 'en', href: abs('/en/about/darebay-at-a-glance') },
            { hreflang: 'ar', href: abs('/ar/about/darebay-at-a-glance') },
            { hreflang: 'es', href: abs('/es/sobre-darebay/darebay-en-cifras') },
            { hreflang: 'x-default', href: abs('/en/about/darebay-at-a-glance') },
        ])
        expect(spanish.alternateLocalesOf(glance, 'es')).toEqual(['ru', 'uk', 'en', 'ar'])
    })

    it('routes only the Spanish hubs that have pages, and none before the tree is declared', () => {
        expect(spanish.CONTENT_SEGMENTS.filter((segment) => segment.startsWith('es/')).sort()).toEqual([
            'es/ayuda',
            'es/ganar-dinero',
            'es/sobre-darebay',
        ])
        const dark = createRegistry(withoutSpanish([liveEntry('earnings-hub', SPANISH_TREES)]))
        expect(dark.CONTENT_SEGMENTS.some((segment) => segment.startsWith('es/'))).toBe(false)
    })

    it('rescues a link to an untranslated Spanish sibling onto the Spanish hub, where there is one', () => {
        expect(spanish.resolveLocalizedLink('/es/ganar-dinero/cuanto-se-gana-haciendo-clips')).toBe('/es/ganar-dinero/cuanto-se-gana-haciendo-clips')
        expect(spanish.resolveLocalizedLink('/es/ganar-dinero/como-funciona-el-pago-por-vistas#umbral')).toBe('/es/ganar-dinero/#umbral')
        // No Spanish About index: left as written, so the dead-link check still catches it.
        expect(spanish.resolveLocalizedLink('/es/sobre-darebay/darebay-es-confiable')).toBe('/es/sobre-darebay/darebay-es-confiable')
    })
})

describe('registry: product links from the Spanish tree stay in the Spanish application', () => {
    const spanish = createRegistry(withSpanish([inSpanish('earnings-hub', '')]))
    const dark = createRegistry(withoutSpanish([liveEntry('earnings-hub', SPANISH_TREES)]))

    it('names Spanish as the application tree of a Spanish reader', () => {
        expect(appLocaleOf('es')).toBe('es')
        expect(appPathFor('es', 'tasks')).toBe('/es/tasks')
        expect(appPathFor('es', 'earn/clips')).toBe('/es/earn/clips')
        expect(appPathFor('es', 'for-business')).toBe('/es/for-business')
        expect(appPathFor('es', '')).toBe('/es')
    })

    it('reads a Spanish application address back as its section, declared or not', () => {
        expect(appSectionOf('/es/tasks')).toBe('tasks')
        expect(appSectionOf('/es')).toBe('')
        expect(appSectionOf('/es/ganar-dinero/')).toBeNull()
    })

    it('leaves a link into the Spanish application as written: it is already the address', () => {
        expect(spanish.appLinkTarget('/es/tasks')).toBeNull()
        expect(spanish.resolveLocalizedLink('/es/tasks')).toBe('/es/tasks')
        expect(spanish.resolveLocalizedLink('/es/earn/clips?from=docs#top')).toBe('/es/earn/clips?from=docs#top')
    })

    it('adds the Spanish application routes to the dead-link allowance the day the tree is declared', () => {
        const added = spanish.APP_ROUTES.filter((route) => !dark.APP_ROUTES.includes(route))
        expect(added).toContain('/es/tasks')
        expect(added).toContain('/es/earn/clips')
        expect(added.every((route) => route.startsWith('/es/'))).toBe(true)
        expect(dark.APP_ROUTES.every((route) => spanish.APP_ROUTES.includes(route))).toBe(true)
        expect(dark.APP_ROUTES.some((route) => route.startsWith('/es/'))).toBe(false)
    })
})

describe('registry: declaring the Spanish tree is validated like any other', () => {
    it('holds the Spanish axis to its stable shape', () => {
        expect(() =>
            parseContentManifest({ ...withSpanish([EN_ONLY]), locales: { ...projectedTrees(SPANISH_TREES).locales, es: { prefix: '/es-es', vitepressKey: 'es' } } }),
        ).toThrow(/manifest\.locales\.es violates the stable locale axis/)
    })

    it('requires a Spanish hub segment for every hub once the tree is declared, and refuses one before', () => {
        const withoutSegment = { ...withSpanish([EN_ONLY]), hubs: { ...spanishHubs, tools: withoutSpanish([]).hubs.tools } }
        expect(() => parseContentManifest(withoutSegment)).toThrow(/manifest\.hubs\.tools is missing "es"/)
        expect(() => parseContentManifest({ ...withoutSpanish([EN_ONLY]), hubs: spanishHubs })).toThrow(/unknown key "es"/)
    })

    it('refuses an accented or capitalised Spanish segment: slugs are ASCII', () => {
        const accented = { ...spanishHubs, earnings: { ...spanishHubs.earnings, es: 'ganar-dinéro' } }
        expect(() => parseContentManifest({ ...withSpanish([EN_ONLY]), hubs: accented })).toThrow(/invalid hub slug manifest\.hubs\.earnings\.es/)
    })

    it('accepts a Spanish slug only on a manifest that declares the tree', () => {
        const page = { id: 'x', hub: 'earnings', slugs: { es: 'cuanto-se-gana' } }
        expect(() => parseContentManifest(withSpanish([page]))).not.toThrow()
        expect(() => parseContentManifest(withoutSpanish([page]))).toThrow(/unknown key "es"/)
    })
})
