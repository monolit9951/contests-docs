// Publisher pages open the localized Brolivo site. Brolivo has been in both stores since 8 December
// 2026, so its two listings may be linked; any other store link on these pages is a mistake.
const STORE_LINK = /href="(https?:\/\/(?:(?:apps|itunes)\.apple\.com|play\.google\.com)[^"]*)"/g
const BROLIVO_LISTINGS = [/^https:\/\/apps\.apple\.com\/[a-z]{2}\/app\/[^/"]+\/id6820898250$/, /^https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.darebay\.brolivo$/]
export function publisherPageFindings(html, { mode, productHref, webHref, availability, contact }) {
  const findings = []
  if (!/class="lp publisher(?:[ "])/.test(html)) findings.push('publisher shell missing')
  if (/class="[^"]*\blp-(?:cta|task-dock)\b/.test(html)) findings.push('creator task funnel rendered')
  const primary = html.match(/<a\b[^>]*class="lp-btn lp-btn-primary"[^>]*href="([^"]+)"/)
  if (primary?.[1] !== webHref) findings.push('primary CTA does not open the localized web app')
  const secondary = html.match(/<a\b[^>]*class="publisher-secondary"[^>]*href="([^"]+)"/)
  if (secondary?.[1] !== (mode === 'brolivo' ? '#how-it-works' : productHref)) findings.push('product discovery link missing')
  if (mode === 'products') {
    const card = html.match(/<a\b[^>]*class="publisher-product-link"[^>]*href="([^"]+)"/)
    if (card?.[1] !== webHref) findings.push('product card does not open the localized web app')
  }
  const status = html.match(/<p\b[^>]*class="publisher-availability"[^>]*>[\s\S]*?<\/p>/)?.[0]
  if (!availability || !status?.includes(availability)) findings.push('availability missing')
  if (!html.includes('href="mailto:' + contact + '"')) findings.push('product contact missing')
  for (const [, href] of html.matchAll(STORE_LINK)) {
    if (!BROLIVO_LISTINGS.some((listing) => listing.test(href))) findings.push('store link is not a Brolivo listing: ' + href)
  }
  if (/href="https?:\/\/[^"/]+:8443(?:[\/"?])/.test(html)) findings.push('old QA port advertised')
  if (mode === 'brolivo' && !html.includes('id="how-it-works"')) findings.push('product detail anchor missing')
  return findings
}
