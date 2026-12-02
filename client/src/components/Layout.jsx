import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { site, whatsappLink } from '../data/site.js'
import { buildPageSchema, pageImage, pageUrl, seoPages, siteUrl } from '../data/seo.js'
import { WhatsAppIcon } from './icons.jsx'

const words = [site.wordmark, 'DESIGN', 'BUILD', 'SHIP']

export function SideRails() {
  const col = (k) => (
    <div key={k}>
      {Array.from({ length: 4 }).flatMap((_, i) => words.map((w, j) => (
        <span key={`${k}-${i}-${j}`} className={j === 0 ? 'hi' : ''}>{w}</span>
      )))}
    </div>
  )
  return (
    <div className="rails" aria-hidden="true">
      <div className="rail left"><div className="rail-track">{col('a')}{col('b')}</div></div>
      <div className="rail right"><div className="rail-track">{col('c')}{col('d')}</div></div>
    </div>
  )
}

export function PageLoader() {
  const [done, setDone] = useState(false)
  useEffect(() => {
    const finish = () => setTimeout(() => setDone(true), 450)
    if (document.readyState === 'complete') finish()
    else window.addEventListener('load', finish, { once: true })
    const safety = setTimeout(() => setDone(true), 2500)
    return () => clearTimeout(safety)
  }, [])
  return (
    <div className={`loader ${done ? 'done' : ''}`} role="status" aria-live="polite" aria-label="Loading page">
      <span className="loader-word">{site.wordmark}</span>
      <div className="loader-bar"><span /></div>
      <span className="loader-sub">{site.slogan}</span>
    </div>
  )
}

// Scrolls to top on page change, or to #hash targets (works across routes).
export function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      let tries = 0
      const go = () => {
        const el = document.querySelector(hash)
        if (el) el.scrollIntoView({ behavior: 'smooth' })
        else if (tries++ < 10) setTimeout(go, 80)
      }
      go()
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname, hash])
  return null
}

function setMetaContent(selector, value) {
  const el = document.querySelector(selector)
  if (el) el.setAttribute('content', value)
}

export function TitleManager() {
  const { pathname } = useLocation()

  useEffect(() => {
    const normalized = pathname.replace(/\/+$/, '') || '/'
    const page = seoPages.find((entry) => entry.path === normalized)
    const url = page ? pageUrl(page) : `${siteUrl}${pathname}`
    const image = page ? pageImage(page) : `${siteUrl}/og-image.png`
    const title = page ? page.title : `Page Not Found — ${site.name}`
    const description = page
      ? page.description
      : 'The requested page could not be found on Go-Tech Solutions. Return to the homepage to explore our software and design services.'
    const robots = page ? page.robots : 'noindex, nofollow'

    document.title = title

    setMetaContent('meta[name="description"]', description)
    setMetaContent('meta[name="robots"]', robots)
    setMetaContent('meta[name="googlebot"]', robots)
    setMetaContent('meta[property="og:title"]', title)
    setMetaContent('meta[property="og:description"]', description)
    setMetaContent('meta[property="og:url"]', url)
    setMetaContent('meta[property="og:image"]', image)
    setMetaContent('meta[property="og:image:secure_url"]', image)
    setMetaContent('meta[name="twitter:title"]', title)
    setMetaContent('meta[name="twitter:description"]', description)
    setMetaContent('meta[name="twitter:url"]', url)
    setMetaContent('meta[name="twitter:image"]', image)

    const canonicalTag = document.querySelector('link[rel="canonical"]')
    if (canonicalTag) canonicalTag.setAttribute('href', url)

    const schemaScript = document.querySelector('script[type="application/ld+json"][data-seo-page="true"]')
    if (schemaScript) {
      const schema = page
        ? buildPageSchema(page)
        : {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            url,
            name: title,
            description,
            isPartOf: { '@id': `${siteUrl}/#website` },
          }
      schemaScript.textContent = JSON.stringify(schema, null, 2)
    }
  }, [pathname])

  return null
}

export function WhatsAppFab() {
  return (
    <a className="fab" href={whatsappLink()} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
      <WhatsAppIcon size={26} />
    </a>
  )
}
