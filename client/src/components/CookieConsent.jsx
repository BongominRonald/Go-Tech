import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Cookie } from 'lucide-react'

const STORAGE_KEY = 'gotech_cookie_consent_v1'

export default function CookieConsent() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let saved = null
    try {
      saved = localStorage.getItem(STORAGE_KEY)
    } catch {
      /* ignore */
    }

    const reopen = () => setOpen(true)
    const timer = saved ? null : window.setTimeout(() => setOpen(true), 650)

    window.addEventListener('gotech:cookie-settings', reopen)

    return () => {
      if (timer) window.clearTimeout(timer)
      window.removeEventListener('gotech:cookie-settings', reopen)
    }
  }, [])

  useEffect(() => {
    document.body.classList.toggle('cookie-banner-open', open)
    return () => document.body.classList.remove('cookie-banner-open')
  }, [open])

  const choose = (choice) => {
    try {
      localStorage.setItem(STORAGE_KEY, choice)
    } catch {
      /* ignore */
    }
    setOpen(false)
  }

  if (!open) return null

  return (
    <aside className="cookie-banner" role="dialog" aria-modal="false" aria-label="Cookie consent">
      <div className="cookie-icon" aria-hidden="true"><Cookie size={20} /></div>
      <div className="cookie-copy">
        <strong>Cookies &amp; privacy</strong>
        <p>
          We use essential cookies and local storage to keep the site working and remember your preferences. No advertising or cross-site tracking. <Link to="/privacy">Read our Privacy Policy</Link>.
        </p>
      </div>
      <div className="cookie-actions">
        <button type="button" className="btn btn-sm btn-ghost" onClick={() => choose('declined')}>Decline</button>
        <button type="button" className="btn btn-sm btn-solid" onClick={() => choose('accepted')}>Accept</button>
      </div>
    </aside>
  )
}
