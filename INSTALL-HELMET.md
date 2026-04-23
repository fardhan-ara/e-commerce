# SECURITY UPDATE - INSTALL HELMET

## Required Action

Install helmet package untuk security headers:

```bash
cd backend
npm install helmet
```

## What is Helmet?

Helmet membantu mengamankan Express apps dengan mengatur berbagai HTTP headers:

- **X-DNS-Prefetch-Control**: Controls browser DNS prefetching
- **X-Frame-Options**: Prevents clickjacking
- **X-Content-Type-Options**: Prevents MIME sniffing
- **X-XSS-Protection**: Enables XSS filter
- **Strict-Transport-Security**: Enforces HTTPS
- **Content-Security-Policy**: Prevents XSS, injection attacks

## Already Implemented

File `backend/src/index.ts` sudah diupdate dengan:

```typescript
import helmet from 'helmet';

app.use(helmet({
  contentSecurityPolicy: false, // Disable for development
}));
```

## For Production

Enable CSP di production:

```typescript
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "https://app.midtrans.com"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));
```

## Verification

Setelah install, restart backend server:

```bash
npm run dev
```

Check response headers di browser DevTools → Network → Response Headers:
- X-Content-Type-Options: nosniff
- X-Frame-Options: SAMEORIGIN
- X-XSS-Protection: 0
