import { projects } from './site.js'

export const siteUrl = 'https://go-tech-solutions.vercel.app'

export const defaultImage = '/og-image.png'

const baseRobots = 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'

export const seoPages = [
  {
    path: '/',
    file: 'index.html',
    label: 'Home',
    schemaType: 'WebPage',
    title: 'Go-Tech Solutions | Software, Web Apps & Design in Uganda',
    description:
      'Go-Tech Solutions builds fast websites, web apps, online stores and brand graphics for businesses in Uganda and East Africa. Fixed UGX quotes and written timelines.',
    robots: baseRobots,
  },
  {
    path: '/samples',
    file: 'samples.html',
    label: 'Portfolio',
    schemaType: 'CollectionPage',
    title: 'Software & Web App Portfolio | Go-Tech Solutions Uganda',
    description:
      'Explore live software built by Go-Tech Solutions in Uganda: e-commerce storefronts, retail platforms, B2B trade portals, workflow tools and academic software.',
    robots: baseRobots,
  },
  {
    path: '/about',
    file: 'about.html',
    label: 'About',
    schemaType: 'AboutPage',
    title: 'About Go-Tech Solutions | Software & Design Studio in Uganda',
    description:
      'Meet Go-Tech Solutions, a Ugandan software engineering and design studio led by Ronald Bongomin. Transparent fixed quotes, written timelines and full code ownership.',
    robots: baseRobots,
  },
  {
    path: '/privacy',
    file: 'privacy.html',
    label: 'Privacy Policy',
    schemaType: 'WebPage',
    title: 'Privacy Policy | Go-Tech Solutions',
    description:
      'How Go-Tech Solutions collects, uses and protects your personal information when you enquire about our software, web and brand design services.',
    robots: baseRobots,
  },
  {
    path: '/terms',
    file: 'terms.html',
    label: 'Terms of Service',
    schemaType: 'WebPage',
    title: 'Terms of Service | Go-Tech Solutions',
    description:
      'Go-Tech Solutions service terms: fixed quotes, revision rounds, payment schedule, code ownership and post-launch support for every software and design project.',
    robots: baseRobots,
  },
]

export function pageUrl(page) {
  return page.path === '/' ? `${siteUrl}/` : `${siteUrl}${page.path}`
}

export function pageImage(page) {
  return `${siteUrl}${page.image || defaultImage}`
}

export function buildPageSchema(page) {
  const url = pageUrl(page)
  const schema = {
    '@context': 'https://schema.org',
    '@type': page.schemaType || 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: page.title,
    description: page.description,
    inLanguage: 'en',
    isPartOf: { '@id': `${siteUrl}/#website` },
    about: { '@id': `${siteUrl}/#organization` },
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: pageImage(page),
      width: 1200,
      height: 630,
    },
  }

  if (page.path !== '/') {
    schema.breadcrumb = {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${siteUrl}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: page.label,
          item: url,
        },
      ],
    }
  }

  if (page.path === '/samples') {
    schema.mainEntity = {
      '@type': 'ItemList',
      name: 'Live software and web applications by Go-Tech Solutions',
      itemListElement: projects.map((project, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: project.name,
        url: project.url,
      })),
    }
  }

  return schema
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function setMeta(html, attribute, key, value) {
  const pattern = new RegExp(
    `<meta\\s+${attribute}="${escapeRegExp(key)}"[^>]*?content="[^"]*"[^>]*?/?>`,
    'i',
  )
  const replacement = `<meta ${attribute}="${key}" content="${value}" />`
  return pattern.test(html) ? html.replace(pattern, replacement) : html
}

function setCanonical(html, url) {
  const pattern = /<link\s+rel="canonical"\s+href="[^"]*"[^>]*?\/?>/i
  const replacement = `<link rel="canonical" href="${url}" />`
  return pattern.test(html) ? html.replace(pattern, replacement) : html
}

function setSchema(html, schema) {
  const block = [
    '<!-- SEO_PAGE_SCHEMA_START -->',
    `<script type="application/ld+json" data-seo-page="true">`,
    JSON.stringify(schema, null, 2),
    '</script>',
    '<!-- SEO_PAGE_SCHEMA_END -->',
  ].join('\n')

  const pattern = /<!-- SEO_PAGE_SCHEMA_START -->[\s\S]*?<!-- SEO_PAGE_SCHEMA_END -->/

  if (pattern.test(html)) return html.replace(pattern, block)
  return html.replace('</head>', `${block}\n  </head>`)
}

export function applyPageSeo(html, page) {
  const url = pageUrl(page)
  const image = pageImage(page)

  let output = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${page.title}</title>`)

  output = setMeta(output, 'name', 'title', page.title)
  output = setMeta(output, 'name', 'description', page.description)
  output = setMeta(output, 'name', 'robots', page.robots || baseRobots)
  output = setMeta(output, 'name', 'googlebot', page.robots || baseRobots)

  output = setMeta(output, 'property', 'og:title', page.title)
  output = setMeta(output, 'property', 'og:description', page.description)
  output = setMeta(output, 'property', 'og:url', url)
  output = setMeta(output, 'property', 'og:image', image)
  output = setMeta(output, 'property', 'og:image:secure_url', image)

  output = setMeta(output, 'name', 'twitter:title', page.title)
  output = setMeta(output, 'name', 'twitter:description', page.description)
  output = setMeta(output, 'name', 'twitter:url', url)
  output = setMeta(output, 'name', 'twitter:image', image)

  output = setCanonical(output, url)
  output = setSchema(output, buildPageSchema(page))

  return output
}
