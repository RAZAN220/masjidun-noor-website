import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const links = [
  ['/', 'Home'], ['/about', 'About Us'], ['/prayer-times', 'Prayer Times'],
  ['/announcements', 'Announcements'], ['/gallery', 'Gallery'], ['/contact', 'Contact'],
  ['/admin', 'Admin']
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link className="brand" to="/" onClick={() => setOpen(false)}>
          <img className="brand-mark" src="/masjidun-noor-logo.png" alt="Masjidun Noor logo" />
          <span><strong>Masjidun Noor</strong><small>Jumma Masjid</small></span>
        </Link>
        <button className="menu-button" aria-label="Toggle navigation" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        <nav className={open ? 'nav-links open' : 'nav-links'} aria-label="Main navigation">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}>{label}</NavLink>
          ))}
          <Link className="nav-donate" to="/donate" onClick={() => setOpen(false)}>Donate</Link>
        </nav>
      </div>
    </header>
  );
}
