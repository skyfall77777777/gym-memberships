'use client';

import { useEffect } from 'react';

export default function BootstrapClient() {
  useEffect(() => {
    import('bootstrap/dist/js/bootstrap.bundle.min.js').then(mod => {
      window.bootstrap = mod.default || mod;
    });
  }, []);

  return null;
}
