# Minkai Safaris

The public marketing website for Minkai Safaris, built with React, TypeScript, and Vite.

## Local development

Requirements: Node.js 22 and npm.

Run npm ci, then npm run dev.

## Quality checks

Run npm run typecheck, npm run lint, and npm run build.

The production build is generated in dist/public.

## Website services

Public pricing and booking verification use the Minkai Admin public API.
Booking inquiries are submitted through the Minkai Safaris Mailer Worker.
The production API base URL is configured through VITE_PUBLIC_API_BASE.

## Deployment

The website is designed for Cloudflare Pages. Configure production environment variables and Content Security Policy for the intended service endpoints before deployment.

The build output directory is dist/public.
