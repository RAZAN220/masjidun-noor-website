import { ArrowUpRight, Mail, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

const linkClass = 'inline-flex min-h-6 items-center gap-2 text-sm text-white/80 transition-colors duration-200 hover:text-[#D8A83E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D8A83E]';

export default function Footer() {
  return (
    <footer className="relative isolate overflow-hidden border-t-[3px] border-[#D8A83E] bg-[#126746] text-[#F4F5F3]">
      <div className="footer-pattern" aria-hidden="true" />
      <div className="container relative">
        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr] lg:gap-16 lg:py-14">
          <section className="max-w-sm sm:col-span-2 lg:col-span-1" aria-label="About Masjidun Noor">
            <Link to="/" className="mb-5 inline-flex items-center gap-4 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D8A83E]">
              <img
                className="h-14 w-14 shrink-0 rounded-lg bg-white p-1.5 object-contain"
                src="/masjidun-noor-logo.png"
                alt="Masjidun Noor logo"
                width="56"
                height="56"
              />
              <span>
                <strong className="block font-serif text-2xl font-semibold tracking-tight text-white">Masjidun Noor</strong>
                <span className="mt-1 block text-[11px] font-semibold uppercase tracking-[.2em] text-[#D8A83E]">Jumma Masjid</span>
              </span>
            </Link>
            <p className="mb-5 max-w-sm text-sm leading-7 text-white/75">
              A welcoming place for prayer, reflection, and community connection.
            </p>
            <address className="mb-3 flex items-start gap-3 not-italic text-sm leading-6 text-white/75">
              <MapPin className="mt-1 shrink-0 text-[#D8A83E]" size={17} aria-hidden="true" />
              <span>Poovarasankulam, Murunkan, Sri Lanka.</span>
            </address>
            <a className={linkClass} href="mailto:masjudunnoorjummamasjid@gmail.com">
              <Mail className="shrink-0 text-[#D8A83E]" size={16} aria-hidden="true" />
              <span>masjudunnoorjummamasjid@gmail.com</span>
            </a>
          </section>

          <nav aria-label="Quick links">
            <h2 className="mb-5 text-xs font-bold uppercase tracking-[.18em] text-[#D8A83E]">Quick Links</h2>
            <ul className="space-y-3">
              <li><Link className={linkClass} to="/">Home</Link></li>
              <li><Link className={linkClass} to="/about">About Us</Link></li>
              <li><Link className={linkClass} to="/prayer-times">Prayer Times</Link></li>
              <li><Link className={linkClass} to="/announcements">Announcements</Link></li>
              <li><Link className={linkClass} to="/gallery">Gallery</Link></li>
            </ul>
          </nav>

          <nav aria-label="Useful links">
            <h2 className="mb-5 text-xs font-bold uppercase tracking-[.18em] text-[#D8A83E]">Useful Links</h2>
            <ul className="space-y-3">
              <li><Link className={linkClass} to="/contact">Contact Us</Link></li>
              <li><Link className={linkClass} to="/contact#committee">Masjid Committee</Link></li>
              <li><Link className={linkClass} to="/donate">Donate</Link></li>
              <li>
                <a
                  className={linkClass}
                  href="https://maps.app.goo.gl/uXddXaFVGZBzEr7a7"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open Masjidun Noor location in Google Maps (opens in a new tab)"
                >
                  <span>Location</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="border-t border-white/15 py-5 text-xs text-white/60">
          <p>© 2026 Masjidun Noor Jumma Masjid.</p>
        </div>
      </div>
    </footer>
  );
}
