"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AuthForm({ type }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    localStorage.setItem('token', 'fake_token'); // Fake auth
    router.push('/dashboard'); // Redirect after login/signup
  };

  return (
    <form onSubmit={handleSubmit} className="form-container">
      <h2 style={{textAlign:'center'}}>{type === 'login' ? 'Log In' : 'Sign Up'}</h2>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={e => setEmail(e.target.value)}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={e => setPassword(e.target.value)}
      />
      <button type="submit" className="button">{type === 'login' ? 'Log In' : 'Sign Up'}</button>
    </form>
  );
}
