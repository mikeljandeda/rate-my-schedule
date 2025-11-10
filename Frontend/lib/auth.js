import bcrypt from 'bcryptjs';

// Mock users DB (replace with real DB)
let users = [];

export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export async function verifyUser(email, password) {
  const user = users.find(u => u.email === email);
  if (!user) return null;
  const match = await bcrypt.compare(password, user.passwordHash);
  return match ? user : null;
}

export async function createUser(email, password) {
  const passwordHash = await hashPassword(password);
  const user = { id: Date.now(), email, passwordHash };
  users.push(user);
  return user;
}


