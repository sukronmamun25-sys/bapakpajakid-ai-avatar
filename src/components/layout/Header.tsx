import { BRAND } from '../../config/brand'

const NAV_LINKS = [
  { href: '#avatar', label: 'Avatar' },
  { href: '#tentang', label: 'Tentang' },
  { href: '#roadmap', label: 'Roadmap' },
]

export function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#top" className="logo" aria-label={`${BRAND.name}, kembali ke atas`}>
          <span className="logo-mark" aria-hidden="true">
            BP
          </span>
          <span className="logo-text">{BRAND.name}</span>
        </a>
        <nav aria-label="Navigasi utama">
          <ul className="nav-list">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
            <li>
              <a href={BRAND.siteUrl} target="_blank" rel="noopener noreferrer" className="nav-external">
                {BRAND.siteLabel}
                <span className="visually-hidden"> (membuka tab baru)</span>
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
