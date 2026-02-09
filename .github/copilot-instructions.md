# AI Code Reviewer - SaaS Platform

A comprehensive AI-powered code review platform for open-source projects built with Next.js, Express, PostgreSQL, and Claude AI.

## Project Overview

This is a monorepo containing:
- **Frontend**: Next.js dashboard for users to manage reviews, subscriptions, and analytics
- **Backend**: Express.js API with PostgreSQL database, Redis queue, and Claude AI integration
- **Shared**: TypeScript types and utilities used across the application

## Tech Stack

- Frontend: Next.js 14, React, TypeScript, TailwindCSS
- Backend: Node.js, Express, TypeScript, Prisma ORM
- Database: PostgreSQL
- Queue: Redis + BullMQ
- AI: Claude API (Anthropic)
- Auth: GitHub OAuth, NextAuth.js
- Payments: Stripe
- Hosting: Vercel (frontend), Railway/Render (backend)

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment variables**:
   - Copy template from docs/ENVIRONMENT.md
   - Create .env.local in both apps/frontend and apps/backend
   - Add your GitHub OAuth credentials and API keys

3. **Set up database**:
   ```bash
   cd apps/backend
   npx prisma migrate dev
   ```

4. **Start development servers**:
   ```bash
   npm run dev
   ```

Access:
- Frontend: http://localhost:3000
- Backend: http://localhost:3001
- API Health: http://localhost:3001/api/health

## Documentation

- [SETUP.md](SETUP.md) - Local development setup
- [CONTRIBUTING.md](CONTRIBUTING.md) - Contributing guidelines
- [docs/BUSINESS_MODEL.md](docs/BUSINESS_MODEL.md) - SaaS business model
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) - System architecture
- [docs/API.md](docs/API.md) - API documentation
- [docs/DATABASE.md](docs/DATABASE.md) - Database schema
- [docs/AUTH_SETUP.md](docs/AUTH_SETUP.md) - Authentication setup
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) - Production deployment

## Key Features

### Free Tier
- 5 PR reviews/month
- Basic code quality checks
- Public repos only
- Community support

### Pro Tier ($29/month)
- Unlimited reviews
- Security scanning
- Performance optimization
- Private repos
- Custom rules
- Integrations

### Team Tier ($99/month)
- Everything in Pro
- Team analytics
- Custom AI training
- Priority support
- SSO/SAML

### Enterprise Tier
- Self-hosted option
- SLA guarantees
- Dedicated AI models
- Compliance reporting

## Project Structure

```
.
├── apps/
│   ├── frontend/          # Next.js dashboard
│   │   ├── src/
│   │   │   ├── app/       # Pages and routes
│   │   │   ├── components/
│   │   │   └── lib/
│   │   ├── package.json
│   │   └── next.config.ts
│   └── backend/           # Express API
│       ├── src/
│       │   ├── index.ts   # Main server
│       │   ├── db.ts      # Database functions
│       │   ├── github.ts  # GitHub integration
│       │   ├── ai.ts      # Claude AI functions
│       │   ├── stripe.ts  # Stripe integration
│       │   ├── queue.ts   # BullMQ setup
│       │   └── schemas.ts # Zod schemas
│       ├── prisma/
│       │   └── schema.prisma
│       ├── package.json
│       └── tsconfig.json
├── packages/
│   └── shared/            # Shared types
├── docs/                  # Documentation
├── .github/               # GitHub configs
├── package.json           # Root workspace
├── tsconfig.json
└── README.md
```

## Commands

- `npm run dev` - Start both frontend and backend
- `npm run build` - Build both applications
- `npm run test` - Run tests
- `npm run lint` - Run ESLint
- `npm run format` - Format with Prettier
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Prisma Studio

## API Overview

Key endpoints:
- `GET /api/health` - Health check
- `GET /api/users/me` - Current user
- `GET /api/repositories` - User repositories
- `POST /api/repositories` - Connect repository
- `GET /api/reviews` - Code reviews
- `POST /api/webhooks/github` - GitHub webhook handler
- `GET /api/subscriptions/me` - User subscription
- `POST /api/subscriptions/upgrade` - Upgrade plan

See docs/API.md for complete API documentation.

## Development Workflow

1. Create feature branch: `git checkout -b feat/my-feature`
2. Make changes with tests
3. Run linter: `npm run lint`
4. Commit: `git commit -m "feat: my feature"`
5. Push and create PR

## Database Migrations

```bash
# Create new migration
cd apps/backend
npx prisma migrate dev --name my_migration

# Apply existing migrations
npx prisma migrate deploy

# View database
npx prisma studio
```

## Deployment

- Frontend: Deploy to Vercel (auto on git push)
- Backend: Deploy to Railway or Render
- Database: Use managed PostgreSQL service
- Redis: Use managed Redis service

See docs/DEPLOYMENT.md for detailed instructions.

## Environment Variables

See docs/ENVIRONMENT.md for complete list of required environment variables.

Key variables needed:
- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string
- `ANTHROPIC_API_KEY` - Claude API key
- `GITHUB_CLIENT_ID/SECRET` - GitHub OAuth credentials
- `STRIPE_SECRET_KEY` - Stripe API key
- `NEXTAUTH_SECRET` - Session encryption key

## Troubleshooting

- **Database connection error**: Ensure PostgreSQL is running: `brew services list`
- **Redis connection error**: Ensure Redis is running: `redis-cli ping`
- **Port in use**: Kill process: `lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill -9`
- **Dependencies error**: Clear cache: `rm -rf node_modules && npm install`

## Support & Questions

- Check documentation in `/docs`
- Review GitHub issues for common problems
- See CONTRIBUTING.md for development guidelines
