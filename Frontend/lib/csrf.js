// lib/csrf.js
import Tokens from "csrf";

const tokens = new Tokens();
const CSRF_SECRET = process.env.CSRF_SECRET || "your-secret-key"; // use env in production

export function generateCsrfToken() {
  const token = tokens.create(CSRF_SECRET);
  return token;
}

export function verifyCsrfToken(tokenFromClient, tokenFromCookie) {
  return tokens.verify(CSRF_SECRET, tokenFromClient) && tokenFromClient === tokenFromCookie;
}
