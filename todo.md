# Flow Task — Frontend POC Checklist

Goal: do a small POC for each tool before starting dev tomorrow. Pick one from each category.

---

## 1. State Management
- [ ] **Zustand** — lightweight, minimal boilerplate, no providers. Good fit for this scale.
- [ ] **Redux Toolkit** — more structure, better devtools, worth knowing for larger codebases.

> POC: manage auth state (user, isAuthenticated). compare how each handles a global store + async action (login API call).

**Leaning toward:** Zustand (simpler, sufficient for this project)

---

## 2. Styling
- [ ] **Tailwind CSS** — utility-first, fast to build with, pairs well with component libraries.
- [ ] **Tailwind CSS + SCSS** — add SCSS on top for complex custom styles or design tokens.

> POC: build a card component and a form. check if SCSS adds enough value or just Tailwind is enough.

**Note:** For a task management UI (boards, cards, modals), Tailwind alone is usually sufficient.

---

## 3. Data Fetching / Server State
- [ ] **TanStack Query (React Query)** — caching, background refetch, loading/error states built in. Best for REST APIs with frequent reads.
- [ ] **SWR** — simpler than React Query, similar caching model, lighter.
- [ ] **Axios only** — manual loading/error state, no caching. Fine for simple cases but repetitive at scale.

> POC: fetch project list with each. compare how loading, error, and cache invalidation after mutation (create project) works.

**Leaning toward:** TanStack Query + Axios (axios as the fetcher, React Query for server state management)

---

## 4. Routing
- [ ] **React Router v6** — industry standard, nested routes, loader pattern.

> No decision needed here. Go with React Router v6.

> POC: set up protected routes (redirect to /login if not authenticated), nested layout routes (sidebar + content area).

---

## 5. Forms
- [ ] **React Hook Form** — minimal re-renders, ref-based, integrates well with Zod for validation.
- [ ] **Formik** — older, more verbose, component-based.

> POC: build a login form + create task form with validation. compare boilerplate and error handling DX.

**Leaning toward:** React Hook Form + Zod (RHF is the modern standard, Zod gives shared validation with backend)

---

## 6. Component Library (optional but speeds up UI)
- [ ] **shadcn/ui** — unstyled Radix primitives + Tailwind. You own the components, no black-box overrides.
- [ ] **Radix UI** — headless primitives only (dialogs, dropdowns, tooltips). Build your own styles.
- [ ] None — build everything from scratch.

> POC: build a modal (task detail view) and a dropdown (priority selector). shadcn/ui is worth it for a project like this.

**Leaning toward:** shadcn/ui (saves time on accessible modals, dropdowns, popovers which this app needs a lot of)

---

## 7. Drag and Drop (task board)
- [ ] **@dnd-kit** — modern, accessible, works well with React. Active maintenance.
- [ ] **react-beautiful-dnd** — older, archived by Atlassian, avoid for new projects.

> POC: drag a task card between columns (To Do → In Progress). This is core to the board UI.

**Go with:** @dnd-kit

---

## 8. HTTP Client + Token Rotation
- [ ] **Axios** — interceptors for request/response. Attach access token, handle 401 + refresh in one place.
- [ ] **Fetch wrapper** — explore as a learning exercise.

> **TODO (explore):** implement token rotation using native `fetch` as a POC.
> Concept: wrap `fetch` in an `apiFetch` utility, catch 401, call `/rotate-token`, retry original request.
> Key challenge: concurrent 401s → use a refresh promise singleton to avoid multiple refresh calls.

**For the project:** use Axios with interceptors. Explore fetch rotation as a side POC.

---

## 9. Rich Text Editor (task description / comments)
- [ ] **Tiptap** — already decided in backend design (ProseMirror JSON stored in DB). Go with this.

> POC: basic editor with bold, italic, bullet list. Check how to serialize to/from the ProseMirror JSON format the backend expects.

---

## Suggested POC order for tomorrow

1. Vite + React + TypeScript setup
2. React Router — protected routes + layout
3. Zustand — auth store
4. Axios — instance + interceptors + token rotation
5. TanStack Query — project list fetch + create mutation
6. React Hook Form + Zod — login form
7. shadcn/ui — modal + dropdown
8. @dnd-kit — drag between columns
9. Tiptap — basic editor
10. Fetch token rotation — side exploration
