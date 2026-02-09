# Contributing

## Development Setup

1. Clone and install:
```bash
git clone <repo>
cd ai-code-reviewer
npm install
```

2. Create environment files:
```bash
cp .env.example .env.local
# Update with your local credentials
```

3. Start development:
```bash
npm run dev
```

4. Open http://localhost:3000

## Project Structure

```
├── apps/
│   ├── frontend/     # Next.js dashboard
│   └── backend/      # Express API
├── packages/
│   └── shared/       # Shared types & utils
├── docs/             # Documentation
└── infra/            # Infrastructure configs
```

## Code Standards

- TypeScript for type safety
- ESLint for code quality
- Prettier for formatting
- Tests for critical paths

## Commit Convention

```
feat: Add new feature
fix: Bug fix
docs: Documentation updates
chore: Build, deps, etc
refactor: Code reorganization
test: Add/update tests
```

## Pull Request Process

1. Create feature branch
2. Make changes with tests
3. Run `npm run lint && npm run test`
4. Submit PR with description
5. Code review required before merge

## Adding Features

1. **Backend Feature**:
   - Add schema update in `prisma/schema.prisma`
   - Run migration: `prisma migrate dev`
   - Add API endpoint in `src/api/`
   - Write tests

2. **Frontend Feature**:
   - Create component in `src/components/`
   - Add page in `src/app/`
   - Update types
   - Test locally

## Testing

```bash
# Run all tests
npm run test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage
```

## Documentation

- Keep README.md updated
- Document complex logic
- Add JSDoc comments
- Update API docs for new endpoints
