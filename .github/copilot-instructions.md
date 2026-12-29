# SysLab (by TEDU) Project Standards
## Technologies & Languages
- Backend: .NET 10 (C# 14+), Minimal API.
- Frontend: React 19 (Functional Components, Hooks), TypeScript, Next.js (App Router, static export), React Flow, Zustand, Tailwind CSS (CDN).
- Database: PostgreSQL (Entity Framework Core + Npgsql, diagram content as jsonb).
## Backend Rules (.NET 10)
- Always use **Primary Constructors** for Dependency Injection.
- Use **Minimal API** mapped in extension methods; do not use Controllers.
- Apply **Clean Architecture**: Domain -> Application -> Infrastructure -> Api.
- Use the **Result Pattern** in services instead of throwing exceptions.
- Prefer `System.Text.Json` with the new .NET 10 features.
## Frontend Rules (React)
- Use Next.js as the build tool (static export: no server-only features); Vite is used only by Vitest.
- Always declare explicit Types/Interfaces for Props (with TS) or JSDoc.
- Complex UI components must be kept separate from React Flow logic.
