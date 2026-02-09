# AI Code Review Companion - SaaS

A comprehensive AI-powered code review platform for open-source projects with a SaaS business model.

## Project Structure

```
.
├── apps/
│   ├── frontend/          # Next.js dashboard application
│   └── backend/           # Node.js/Express API server
├── packages/
│   └── shared/            # Shared types and utilities
├── docs/                  # Documentation and business specs
└── infra/                 # Infrastructure and deployment configs
```

## Features

### Free Tier
- 5 PR reviews per month per repository
- Basic code quality checks
- Public repositories only
- Community support

### Pro Tier ($29/month)
- Unlimited PR reviews
- Advanced security scanning
- Performance optimization suggestions
- Private repository support
- Custom rule configurations
- Slack/Discord notifications

### Team Tier ($99/month for 5 repos)
- Everything in Pro
- Team analytics dashboard
- Custom AI training
- Priority support
- SSO/SAML authentication

### Enterprise Tier (Custom)
- Self-hosted option
- SLA guarantees
- Dedicated AI models
- Advanced compliance reporting

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, TailwindCSS
- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL
- **Auth**: GitHub OAuth, NextAuth.js
- **Payments**: Stripe
- **Storage**: S3
- **Queue**: BullMQ (Redis)
- **AI**: Claude API / OpenAI
- **Monitoring**: Sentry, PostHog
- **Hosting**: Vercel (frontend), Railway/Render (backend)

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- PostgreSQL 14+
- Redis

### Installation

```bash
npm install
npm run build
npm run dev
```

### Environment Setup

Create `.env.local` files in `apps/frontend` and `apps/backend` with:

```
# Frontend (.env.local)
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_GITHUB_CLIENT_ID=your_github_client_id

# Backend (.env.local)
DATABASE_URL=postgresql://user:password@localhost:5432/ai_code_reviewer
GITHUB_CLIENT_SECRET=your_github_secret
STRIPE_SECRET_KEY=your_stripe_key
REDIS_URL=redis://localhost:6379
```

## Development

Start development servers:
```bash
npm run dev
```

Frontend runs on `http://localhost:3000`
Backend runs on `http://localhost:3001`

## Documentation

See [docs/](docs/) for:
- [Business Model](docs/BUSINESS_MODEL.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Database Schema](docs/DATABASE.md)
- [API Documentation](docs/API.md)

## License

MIT
