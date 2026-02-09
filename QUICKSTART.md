# 🚀 CodeReview AI - Quick Start Guide

Welcome to **CodeReview AI**, the AI-powered code review platform!

## What's Included

### ✨ Features
- 🤖 AI-powered code reviews using Claude AI
- 📊 Real-time analytics dashboard
- 🔐 GitHub OAuth authentication
- 💳 Stripe payment integration
- 🎯 Multiple subscription tiers (Free, Pro, Team, Enterprise)
- 📈 Performance metrics and issue tracking
- 🔔 Real-time notifications

### 📁 Project Structure
```
CodeReview-AI/
├── apps/
│   ├── frontend/        # Next.js dashboard
│   └── backend/         # Express.js API
├── packages/
│   └── shared/          # Shared TypeScript types
└── docs/                # Documentation
```

## 🏃 Quick Start (Local Development)

### Prerequisites
- Node.js 18+
- PostgreSQL
- Redis
- GitHub OAuth credentials
- Anthropic API key (Claude)

### Setup

1. **Clone and install**
   ```bash
   git clone https://github.com/Rajlalith/CodeReview-AI.git
   cd CodeReview-AI
   npm install
   ```

2. **Configure environment**
   ```bash
   # Backend
   cp apps/backend/.env.example apps/backend/.env.local
   # Add your credentials to .env.local

   # Frontend
   cp apps/frontend/.env.example apps/frontend/.env.local
   ```

3. **Setup database**
   ```bash
   cd apps/backend
   npx prisma migrate dev
   ```

4. **Start development servers**
   ```bash
   npm run dev
   ```

   - Frontend: http://localhost:3000
   - Backend: http://localhost:3001

## 📚 Key Endpoints

### API Routes
- `GET /api/health` - Health check
- `GET /api/users/me` - Current user
- `GET /api/repositories` - List repositories
- `POST /api/reviews` - Create code review
- `GET /api/reviews` - List reviews
- `GET /api/analytics` - Analytics data

### UI Routes
- `/` - Landing page
- `/auth/signin` - GitHub login
- `/dashboard` - Main dashboard
- `/analytics` - Analytics dashboard
- `/review?id=...` - Review details
- `/pricing` - Pricing plans

## 🎯 Core Workflows

### 1. Generate a Code Review
```bash
curl -X POST http://localhost:3001/api/reviews \
  -H "Content-Type: application/json" \
  -d '{
    "repositoryId": "repo-id",
    "owner": "github-username",
    "repo": "repo-name"
  }'
```

### 2. Get Analytics
```bash
curl http://localhost:3001/api/analytics
```

### 3. View Dashboard
Visit http://localhost:3000/dashboard after signing in

## 🔧 Available Commands

```bash
npm run dev          # Start both frontend and backend
npm run build        # Build for production
npm run test         # Run tests
npm run lint         # Run ESLint
npm run format       # Format code with Prettier
npm run db:migrate   # Run database migrations
npm run db:studio    # Open Prisma Studio
```

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14, React, TypeScript, TailwindCSS |
| **Backend** | Node.js, Express, TypeScript, Prisma ORM |
| **Database** | PostgreSQL |
| **Queue** | Redis + BullMQ |
| **AI** | Claude AI (Anthropic) |
| **Auth** | GitHub OAuth, NextAuth.js |
| **Payments** | Stripe |

## 🚀 Deployment

### Frontend
Deploy to **Vercel** (recommended for Next.js)
```bash
vercel deploy
```

### Backend
Deploy to **Railway**, **Render**, or **Heroku**

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for details.

## 📖 Documentation

- [SETUP.md](SETUP.md) - Development setup guide
- [CONTRIBUTING.md](CONTRIBUTING.md) - How to contribute
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) - System architecture
- [docs/API.md](docs/API.md) - API documentation
- [docs/DATABASE.md](docs/DATABASE.md) - Database schema
- [GITHUB_PUBLISH.md](GITHUB_PUBLISH.md) - Publishing to GitHub

## 🤝 Contributing

We welcome contributions! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## 📝 License

MIT License - see LICENSE file for details

## 💬 Support

- 📧 Email: support@codereview.ai
- 💬 GitHub Issues: Report bugs and request features
- 💭 GitHub Discussions: Ask questions and share ideas

## 🎉 Getting Started

1. **For Users**: Start at `/auth/signin` to connect your GitHub account
2. **For Developers**: Follow the Quick Start guide above
3. **For Contributors**: See CONTRIBUTING.md

---

Built with ❤️ using Claude AI, Next.js, and Express.js
