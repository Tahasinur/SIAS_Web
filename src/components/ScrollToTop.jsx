import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Route changes keep the old scroll position by default, which would open pages halfway down. */
export default function ScrollToTop() {
  const { pathname } = useLocation();
  // Braces matter: newer browsers return a promise here, which React would treat as a cleanup function.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}
