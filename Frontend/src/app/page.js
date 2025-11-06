import Link from 'next/link';

export default function LandingPage() {
  return (
    <div style={{textAlign: 'center', marginTop: '150px'}}>
      <h1 style={{fontSize: '36px', marginBottom: '20px'}}>Welcome to My Schedule App</h1>
      <p style={{marginBottom: '30px'}}>Plan smart. Laugh at your own schedule.</p>
      <div>
        <Link href="/login"><button className="button">Log In</button></Link>
        <Link href="/signup"><button className="button" style={{marginLeft: '10px'}}>Sign Up</button></Link>
      </div>
    </div>
  );
}
