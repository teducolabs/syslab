# Agent instructions

Rules for coding agents working in this repository.

## Git workflow (mandatory)

- **Never commit or push directly to `master`.** A push to `master` starts the production deploy workflows.
- Before the first commit, create a branch from an up-to-date `master`:
  - `feature/<short-description>` for new features, refactors and other changes
  - `bugfix/<short-description>` for bug fixes
- If you are on `master` with uncommitted changes, create the branch first; the changes move with you.
- Write commit messages in the existing style: `feat: ...`, `fix: ...`, `refactor: ...`, `chore: ...`.
- Push the branch and open a pull request into `master`. In the description, say what changed, why, and how it was verified.
- Do not merge the pull request yourself; a person reviews and merges it.
- Never force-push to `master`, and never commit secrets or local settings (`appsettings.Development.json`, `.env*.local`).

## Code quality

- Follow the project conventions in [.github/copilot-instructions.md](.github/copilot-instructions.md) and [.editorconfig](.editorconfig).
- Read the surrounding code first and match its structure, naming and style. Reuse what exists before adding something new.
- Keep changes focused on the task; no unrelated refactors or reformatting.
- Do not add a dependency unless the task needs it; mention it in the pull request.
- Add or update tests when behaviour changes. Do not delete, skip or weaken a test to make it pass.
- Update the relevant file in `docs/` or a `README.md` when behaviour, the API or the data format changes.

### Backend (.NET 10, `src/backend/`)

- Clean Architecture: Domain -> Application -> Infrastructure -> Api.
- Minimal API mapped in extension methods; no controllers.
- Primary constructors for dependency injection.
- Result pattern in services instead of throwing exceptions.
- Package versions are managed in `Directory.Packages.props`.

### Frontend (React 19 + TypeScript, `src/frontend/`)

- Next.js App Router with static export: no server-only features.
- Explicit types or interfaces for component props.
- Keep complex UI components separate from React Flow logic.
- Tailwind is built through PostCSS; theme tokens are in `tailwind.config.js`.

### Shared catalog (`src/shared/catalog/`)

- Used by both frontend and backend: after changing it, run both test suites.

## Verify before opening a pull request

Pull requests run no CI, so run the checks for what you changed:

```bash
cd src/backend && dotnet test
cd src/frontend && npm test && npm run typecheck && npm run build
```

Report failures or skipped checks in the pull request.

## This is NOT the Next.js you know

The frontend (`src/frontend/`) uses a Next.js version with breaking changes: APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `src/frontend/node_modules/next/dist/docs/` before writing any frontend code. Heed deprecation notices.
