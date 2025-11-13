'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch('/api/auth/verify', { credentials: 'include' });

        if (res.ok) {
          setAuthenticated(true); // JWT is valid
          
          // If on login or signup page while authenticated, redirect to dashboard
          const path = window.location.pathname;
          if (path === '/login' || path === '/signup') {
            router.push('/dashboard');
          }

        } else {
          setAuthenticated(false);
          // If on a protected page while not authenticated, redirect to login
          const path = window.location.pathname;
          if (path.startsWith('/dashboard')) {
            router.push('/login');
          }
        }

      } catch (err) {
        console.error(err);
        setAuthenticated(false);
        const path = window.location.pathname;
        if (path.startsWith('/dashboard')) {
          router.push('/login');
        }
      } finally {
        setChecked(true);
      }
    }

    checkAuth();
  }, [router]);

  if (!checked) return null;

  return authenticated ? children : null;
}




