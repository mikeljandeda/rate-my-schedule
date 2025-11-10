/* Some example code just to understand flow*/

import { NextResponse } from 'next/server';
import { verifyUser } from '../../../../../lib/auth';
import { generateJWT } from '../../../../../lib/jwt';
import db from '../../../../../lib/db'; // e.g., prisma client <-- we might wanna use this or probably sql2

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    const user = await db.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ message: 'Invalid email or password' }, { status: 401 });
    }

    const valid = await verifyUser(password, user.password);
    if (!valid) {
      return NextResponse.json({ message: 'Invalid email or password' }, { status: 401 });
    }

    const token = generateJWT({ id: user.id, email: user.email });

    const res = NextResponse.json({ message: 'Login successful' });
    res.cookies.set('auth', token, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 60 * 24
    });
    return res;
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
