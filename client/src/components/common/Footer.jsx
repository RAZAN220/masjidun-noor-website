import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <h3>Masjidun Noor</h3>
          <p>Jumma Masjid, Poovarasankulam, Murunkan, Sri Lanka.</p>
        </div>
        <div>
          <h4>Explore</h4>
          <div className="footer-links">
            <Link to="/about">About Us</Link><Link to="/prayer-times">Prayer Times</Link>
            <Link to="/announcements">Announcements</Link><Link to="/donate">Donate</Link>
          </div>
        </div>
        <div>
          <h4>Contact</h4>
          <p><MapPin size={16} /> Poovarasankulam, Murunkan</p>
          <p><Phone size={16} /> Contact details to be added</p>
          <p><Mail size={16} /> <a href="mailto:masjudunnoorjummamasjid@gmail.com">masjudunnoorjummamasjid@gmail.com</a></p>
        </div>
      </div>
      <div className="container footer-bottom">© {new Date().getFullYear()} Masjidun Noor Jumma Masjid</div>
    </footer>
  );
}
