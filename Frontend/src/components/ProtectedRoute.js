'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const token = Cookies.get('authToken'); // Check auth token in cookies
    if (token) {
      setIsAuthenticated(true);
    } else {
      router.push('/login'); // Redirect to login if no token
    }
    setChecked(true);
  }, [router]);

  // Show nothing while checking
  if (!checked) return null;

  return isAuthenticated ? children : null;
}

