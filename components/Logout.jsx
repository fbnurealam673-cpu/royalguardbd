'use client';
export default function Logout() {
  return <button onClick={async () => { await fetch('/api/auth', { method: 'DELETE' }); window.location.href = '/'; }} className="btn-outline w-full py-2 text-sm">Logout</button>;
}
