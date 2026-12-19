const headers = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];
module.exports = { reactStrictMode: true, poweredByHeader: false, headers: async () => [{ source: '/:path*', headers }],
  // the Experience page lives at /experience-royalguardbd (same URL as the live site)
  redirects: async () => [{ source: '/experience', destination: '/experience-royalguardbd', permanent: true }],
};
