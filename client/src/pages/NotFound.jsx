import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return <><Helmet><title>Page Not Found | Masjidun Noor</title></Helmet><section className="not-found"><span>404</span><h1>Page not found</h1><p>The page you are looking for does not exist.</p><Link className="button green" to="/">Return Home</Link></section></>;
}
