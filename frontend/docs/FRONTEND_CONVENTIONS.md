# Frontend conventions

The product is called **Wayfare** (use that name in any text users see). **Contour** is only the name of the design tokens.

How we build the frontend. Every teammate reads this before writing code. If something here is wrong, tell Person 1.

**Visual reference (design canvas):** https://claude.ai/artifact/KdKT24YMgAJ4AF2aJYc3Si — boards `StyleGuide`, `Main`, `Mobile`, `Flights`, `HotelRooms`, `SeatSelect`, `Checkout`, `Itinerary`, `Dashboard`. Copy the look and behaviour, not the code.

## 0. Ground rules

1. **Do not edit `src/components/ui` or `src/lib`; ask Person 1.** Need a change in a shared component or helper? Open an issue or message Person 1 instead of patching it in your PR.
2. **Use only the Contour tokens** (section 9). No hex values, other fonts, `px` sizes or one-off radii in components.
3. Backend contract = `backend/src` controllers/DTOs and Swagger (`http://localhost:3000/docs`), not the PDF.
4. No tokens or credentials in `localStorage`, `sessionStorage` or any JS-readable place. Auth is httpOnly cookies.
5. Every data view has loading, error and empty states. Lists over 10 rows paginate with page size 10. Every delete or cancel uses `ConfirmDialog`.
6. Before a PR: `npm run lint`, `npm run typecheck`, `npm run build` (CI runs the same).
7. No new npm dependency without asking Person 1.

## 1. Stack

Next.js 16 (App Router, Turbopack), React 19, TypeScript strict, Tailwind CSS v4 (theme in `src/app/globals.css`, no `tailwind.config`), shadcn/ui (Radix), react-hook-form + zod, TanStack Query. `cacheComponents` is off: a page that reads cookies is dynamic; `export const revalidate = N` makes ISR.

Next 16 differences you will hit:

- `middleware.ts` is now **`src/proxy.ts`**.
- `params` and `searchParams` are Promises: `const { id } = await params`.
- Page and layout props are global types: `PageProps<"/hotels/[id]">`, `LayoutProps<"/admin">`.
- `error.tsx` receives `retry()`.
- Bundled docs: `node_modules/next/dist/docs/`.

## 2. Folders

```
src/
  app/                    routes only (guard, fetch, compose)
  features/<area>/        api.ts, types.ts, hooks.ts, schemas.ts, components/
  components/ui/          shadcn, themed            (Person 1 only)
  components/shared/      app-wide components       (Person 1 only, except ImageUploader)
  lib/                    api clients and helpers   (Person 1 only)
  proxy.ts                session refresh + route protection
```

## 3. Environment

| Variable | Where | Use |
| --- | --- | --- |
| `BACKEND_URL` | server only | Read **only** by `next.config.ts`. Local default `http://localhost:3000`. Set it before `next build` for any deployment. |
| `NEXT_PUBLIC_PLATFORM_CURRENCY` | browser | Must match the backend `PLATFORM_CURRENCY`. |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | browser | Stripe **test** publishable key. |

The browser always calls same-origin `/api/*`; `next.config.ts` rewrites it to the backend. Never write a host or port in code.

## 4. Calling the backend

Paths never include `/api`.

### `api` (Client Components)

`import { api } from "@/lib/api/client"`

`api.get<T>(path, { query?, signal?, redirectOnUnauthorized? })`, `api.post<T>(path, body?, options?)`, `api.patch`, `api.put`, `api.delete<T>(path, body?, options?)`.

```ts
const page = await api.get<Page<Hotel>>("/hotels/search", { query: { city: "dubai", checkIn, checkOut, guests: 2 } });
await api.delete(`/flight-bookings/${id}`);
```

On a 401 it runs **one** shared refresh (`POST /api/auth/refresh`) for all requests that failed together, retries once, then sends the user to `/login?next=<path>&reason=expired`. Pass `redirectOnUnauthorized: false` when 401 is a normal answer. A 403 "temporary password" sends the user to `/change-password`.

### `serverApi` (Server Components, private data)

`import { serverApi } from "@/lib/api/server"` — forwards the user's cookies, never cached. `serverApi.get<T>(path, { query? })`, `serverApi.post<T>(path, body?)`.

```ts
const booking = await serverApi.get<FlightBooking>(`/flight-bookings/${id}`);
```

### `publicGet` (static / ISR pages, public data)

`import { publicGet } from "@/lib/api/server"` — sends **no** cookies, so the result can be cached. `publicGet<T>(path, { query?, revalidate: seconds | false })`.

```ts
export const revalidate = 300;
const posts = await publicGet<Page<Post>>("/posts", { query: { limit: 3 }, revalidate: 300 });
```

### Pages and lists

`import { toPage, type Page } from "@/lib/api/shared"` — `Page<T> = { items, page, limit, total, pages }`. `toPage(data)` also accepts the reference-data shape `{ items, pagination }`.

```ts
const page = toPage(await api.get<ReferenceList<City>>("/cities"));
```

### `referenceApi`

`import { referenceApi, type Country, type City, type Airport } from "@/lib/api/reference"`

`countries(search?, limit?)`, `cities(search?, countryCode?, limit?)`, `airports({ search?, countryCode?, cityId?, limit? })` (each returns `Page<T>`), `currencies()` (supported codes).

```ts
const { items } = await referenceApi.airports({ search: "CAI" });
```

### Missing endpoint

Write the typed call in your `api.ts` exactly as Swagger defines it. If it does not exist, add `// TODO(backend gap): ...` and a small fixture behind that function, keep the UI working, and list it in your PR.

## 5. Errors and forms

### `ApiError`, `isApiError`, `errorMessage`

`import { ApiError, isApiError, errorMessage } from "@/lib/api/errors"` — `ApiError` has `status`, `message` (the backend's text), `fieldErrors: { field, messages[] }[]`, `lockedUntil?`, `retryAfterSeconds?`.

```ts
catch (e) { if (isApiError(e) && e.status === 409) toast.error(e.message); else toast.error(errorMessage(e)); }
```

### `applyApiErrors`

`import { applyApiErrors } from "@/lib/forms"` — `applyApiErrors(error, setError, fields, messageToField?)`: puts backend field errors on react-hook-form fields and returns any leftover text for a `FormAlert` (or `null`). `messageToField` maps a field-less 400 onto a field by message pattern.

```ts
const form = useForm<Values>({ resolver: zodResolver(schema), mode: "onBlur" });
const onSubmit = form.handleSubmit(async (v) => {
  try { await api.post("/hotel-bookings", v); }
  catch (e) { setFormError(applyApiErrors(e, form.setError, ["checkIn", "checkOut"], { checkIn: /date/i })); }
});
```

## 6. Auth and roles

| Piece | Import | Use |
| --- | --- | --- |
| `useAuth()` | `@/features/auth/auth-provider` | `{ user, role, status: "loading" \| "authenticated" \| "guest", setUser, refresh, signOut(reason?) }` |
| `useRole()` | `@/features/auth/auth-provider` | `"guest" \| "user" \| "admin" \| "airline_moderator" \| "hotel_moderator" \| "moderator_unlinked"` |
| `requireUser(path)` | `@/features/auth/server` | Server guard: guest → `/login?next=path`; temporary password → `/change-password`. Returns the user. |
| `requireRole(path, roles)` | `@/features/auth/server` | Same, and wrong role → `/403`. |
| `getCurrentUser()` | `@/features/auth/server` | User or `null`, no redirect. |
| `AuthHydrator` | `@/features/auth/auth-hydrator` | `<AuthHydrator user={user}>` around server-guarded content so the client knows the user at once. |
| `PROTECTED_PREFIXES` | `src/proxy.ts` | Add your private route prefix here **and** guard its layout. |

```tsx
// src/app/bookings/layout.tsx
export default async function BookingsLayout({ children }: LayoutProps<"/bookings">) {
  const user = await requireUser("/bookings");
  return <AuthHydrator user={user}>{children}</AuthHydrator>;
}

// a client button that needs a signed-in user
const { status } = useAuth();
if (status === "guest") router.push(`/login?next=${encodeURIComponent(pathname)}`);
```

Roles come from `GET /api/auth/me`: `role` plus `airlineId` / `hotelId` (null when not applicable). A moderator with `airlineId` is an airline moderator, with `hotelId` a hotel moderator; a moderator with neither is `moderator_unlinked` and gets the 403 page.

| Role | Lands on after login (no `?next=`) | May open |
| --- | --- | --- |
| user | `/` | public and user pages |
| admin | `/admin` | `/admin/*` only (not the moderator dashboards) |
| airline moderator | `/moderator/airline` | `/moderator/airline/*` only |
| hotel moderator | `/moderator/hotel` | `/moderator/hotel/*` only |
| unlinked moderator | `/403` | nothing private |

`/moderator` redirects to the right dashboard. Opening the other dashboard (or `/admin`) shows the shared 403 page. `?next=` still wins after login when it is a safe same-site path.

```ts
await requireRole("/moderator/hotel", ["hotel_moderator"]);   // what the hotel layout does
```

Session: 30 minutes without user input (pointer, key, touch, scroll, in any open tab) signs the user out; a dialog warns one minute before with "Stay signed in". Background polling never counts as activity. After logging in again the user returns to the page they were on (`?next=`). Keep long forms short or split them so little is lost.

## 7. Rendering rules

- Public pages: static or ISR with `publicGet`, plus `export const metadata` (title, description).
- Private pages: server guard + `serverApi`, or a client component with TanStack Query.
- The root layout reads no cookies, so it never makes a page dynamic.
- Flight times always in the airport's zone (`formatInAirportTz`). Booking money in `PLATFORM_CURRENCY`; itinerary budgets in the user's `preferredCurrency`.

## 8. Shared components and helpers

### UI kit (shadcn, themed)

`import { Button } from "@/components/ui/button"` (same pattern for `input`, `textarea`, `label`, `select`, `checkbox`, `dialog`, `alert-dialog`, `tabs`, `badge`, `card`, `skeleton`, `dropdown-menu`, `sheet`, `sonner`). Same API as shadcn.

| Component | Props worth knowing |
| --- | --- |
| `Button` | `variant`: `default` (slate, white text), `secondary`, `outline`, `ghost`, `destructive`, `link`; `size`: `default`, `sm`, `lg`, `icon` (all ≥ 44 px); `asChild` |
| `Badge` | `variant`: `default`, `secondary`, `sand`, `mist`, `success`, `destructive`, `outline`, `ghost` |
| `Tabs` / `TabsList` / `TabsTrigger` | Pill tabs; active tab is slate with white text |
| `Card`, `CardHeader`, `CardTitle`, `CardContent`, `CardFooter` | 28 px radius, white surface |
| Toasts | `import { toast } from "sonner"` — Toaster is already mounted |

```tsx
<Button asChild><Link href="/flights">Search flights</Link></Button>
<Button variant="destructive" onClick={...}>Cancel booking</Button>
toast.success("Profile saved");
```

### FormField, FormAlert

`import { FormField, FormAlert } from "@/components/shared/form-field"`

- `FormField`: `id`, `label`, `error?`, `hint?`, `required?`, `className?`, `children` (one control; `id`, `aria-invalid`, `aria-describedby` are injected).
- `FormAlert`: `tone?: "error" | "info"`, `children` (renders nothing when empty).

```tsx
<FormAlert>{formError}</FormAlert>
<FormField id="email" label="Email" error={errors.email?.message}>
  <Input type="email" {...form.register("email")} />
</FormField>
```

### ConfirmDialog

`import { ConfirmDialog } from "@/components/shared/confirm-dialog"`

Props: `title`, `description?`, `confirmLabel`, `cancelLabel?` (default "Keep it"), `destructive?` (default true), `onConfirm` (may be async; a thrown error is shown in the dialog and it stays open), `trigger?` or `open` + `onOpenChange`.

```tsx
<ConfirmDialog
  title="Cancel booking TPX-4821?"
  description="You will get a 50% refund of EGP 24,150. This can't be undone."
  confirmLabel="Cancel booking"
  cancelLabel="Keep booking"
  onConfirm={() => api.delete(`/flight-bookings/${id}`)}
  trigger={<Button variant="destructive">Cancel booking</Button>}
/>
```

### Pagination, PAGE_SIZE

`import { Pagination, PAGE_SIZE } from "@/components/shared/pagination"`

Props: `page`, `pages`, `onPageChange?(page)` (client) or `hrefFor?(page)` (server links), `className?`. Hidden when `pages <= 1`. `PAGE_SIZE = 10`.

```tsx
<Pagination page={data.page} pages={data.pages} onPageChange={setPage} />
<Pagination page={page} pages={pages} hrefFor={(p) => `?page=${p}`} />
```

### DataTable

`import { DataTable, type DataTableColumn } from "@/components/shared/data-table"`

Props: `columns: { key, header, cell(row), numeric?, className? }[]`, `rows`, `getRowId(row)`, `caption`, `empty?`, `className?`. Table on tablet/desktop, stacked cards on phones.

```tsx
<DataTable
  caption="Your flight bookings"
  rows={data.items}
  getRowId={(b) => b._id}
  columns={[
    { key: "ref", header: "Reference", cell: (b) => b.reference },
    { key: "status", header: "Status", cell: (b) => <StatusBadge status={b.status} /> },
    { key: "total", header: "Total", numeric: true, cell: (b) => formatMoney(b.total) },
  ]}
  empty={<EmptyState title="No bookings yet" />}
/>
```

### EmptyState, LoadingState, ErrorState, QueryState

`import { EmptyState, LoadingState, ErrorState, QueryState } from "@/components/shared/states"`

- `EmptyState`: `title`, `description?`, `action?`, `className?`.
- `LoadingState`: `rows?` (default 3), `label?`, `className?`.
- `ErrorState`: `error?`, `title?`, `onRetry?`, `className?`.
- `QueryState`: `query` (a TanStack query), `children(data)`, `isEmpty?(data)`, `empty?`, `loading?`.

```tsx
const q = useQuery({ queryKey: ["bookings", page], queryFn: () => bookingsApi.list(page) });
<QueryState query={q} isEmpty={(d) => d.items.length === 0}
  empty={<EmptyState title="No bookings yet" description="Search for a flight to make your first booking." />}>
  {(d) => <BookingList items={d.items} />}
</QueryState>
```

### StatusBadge

`import { StatusBadge, type BookingStatus } from "@/components/shared/status-badge"`

Props: `status`: `"Pending Payment" | "Confirmed" | "Completed" | "Expired" | "Cancelled"` (backend values). Always shows the word and an icon.

```tsx
<StatusBadge status={booking.status} />
```

### CountrySelect, CitySelect, AirportSelect, SearchSelect

`import { CountrySelect, CitySelect, AirportSelect } from "@/components/shared/reference-selects"`
`import { SearchSelect } from "@/components/shared/search-select"`

Shared props: `id?`, `value: string | null`, `onChange(value, item)`, `valueLabel?` (text before options load), `placeholder?`, `disabled?`, aria props (injected by `FormField`).

- `CountrySelect`: value = ISO code (`"EG"`); item has `name`, `currency`.
- `CitySelect`: value = city id (`"cairo"`); extra prop `countryCode?`.
- `AirportSelect`: value = IATA (`"CAI"`); extra props `countryCode?`, `cityId?`; item has `timeZone`.
- `SearchSelect<T>`: the generic combobox: `queryKey`, `fetchItems(search)`, `getValue`, `getLabel`, `getDescription?`.

```tsx
<Controller control={form.control} name="origin" render={({ field }) => (
  <FormField id="origin" label="From" error={errors.origin?.message}>
    <AirportSelect value={field.value || null} onChange={(code, airport) => { field.onChange(code ?? ""); setZone(airport?.timeZone); }} />
  </FormField>
)} />
```

### OptionSelect

`import { OptionSelect, type Option } from "@/components/shared/option-select"`

Props: `id?`, `value`, `onValueChange(value)`, `onBlur?`, `options: (string | { value, label })[]`, `placeholder?`, `disabled?`, aria props.

```tsx
<FormField id="cabin" label="Cabin">
  <OptionSelect value={cabin} onValueChange={setCabin} options={["Economy", "Business"]} />
</FormField>
```

### PageHeader, Breadcrumbs, BackLink

`import { PageHeader, Breadcrumbs, BackLink } from "@/components/shared/page-header"`

- `PageHeader`: `title`, `description?`, `breadcrumbs?: { label, href? }[]`, `back?: { href, label }`, `actions?`, `className?`.
- `Breadcrumbs`: `items`, `className?`. `BackLink`: `href`, `children`.

```tsx
<PageHeader title="Booking TPX-4821" back={{ href: "/bookings", label: "Back to bookings" }}
  actions={<Button variant="secondary">Download e-ticket</Button>} />
```

### StatusPage

`import { StatusPage } from "@/components/shared/status-page"` — `code`, `title`, `description`, `actions?`. Full-page message (used by 403/404/errors).

```tsx
<StatusPage code="404" title="We could not find that booking" description="Check the link or open your bookings." />
```

### DashboardShell, ComingSoon, nav lists

`import { DashboardShell, ComingSoon } from "@/components/shared/dashboard-shell"`
`import { MAIN_NAV, ADMIN_NAV, AIRLINE_NAV, HOTEL_NAV, type NavItem } from "@/components/shared/nav-config"`

- `DashboardShell`: `title`, `nav: NavItem[]`, `children` (already used by the admin and moderator layouts; you only write pages).
- `ComingSoon`: `title`, `owner?` (placeholder body; replace it with your page).
- Add a new route to the right list in `nav-config.ts` via Person 1.

```tsx
// src/app/admin/accounts/page.tsx: replace the placeholder body with your page
export default function AccountsPage() { return <AccountsTable />; }
```

### Logo, LogoMark

`import { Logo, LogoMark } from "@/components/shared/logo"` — `Logo`: `href?`, `className?`; `LogoMark`: `className?`, `title?`.

```tsx
<LogoMark className="size-6" title="Wayfare" />
```

### Money

`import { formatMoney, PLATFORM_CURRENCY } from "@/lib/money"` — `formatMoney(amount, currency = PLATFORM_CURRENCY)` takes major units.

```tsx
<span className="tabular">{formatMoney(24150, "EGP")}</span>   // "EGP 24,150"
```

### Dates

`import { formatInAirportTz, formatTimeInAirportTz, localToUtc, utcToLocalInput, formatDate, formatDateTime, formatRelative, todayIsoDate } from "@/lib/dates"`

| Helper | Use |
| --- | --- |
| `formatInAirportTz(utc, zone, { withZone? })` | `"Mon 8 Dec, 14:05"` in the airport's IANA zone (flights, GEN-06) |
| `formatTimeInAirportTz(utc, zone)` | `"14:05"` |
| `localToUtc("2026-12-08T14:05", zone)` | form value at an airport → UTC ISO for the API |
| `utcToLocalInput(utc, zone)` | API value → `datetime-local` input value |
| `formatDate(value, zone?)`, `formatDateTime(value)`, `formatRelative(value)` | other dates |
| `todayIsoDate()` | `min` for date inputs |

```tsx
<time className="tabular">{formatInAirportTz(flight.departureTime, origin.timeZone)}</time>
```

### cn

`import { cn } from "@/lib/utils"` — class merge that knows the Contour tokens. Always use this one.

```tsx
<div className={cn("rounded-card bg-surface p-6", selected && "bg-tint-sage")} />
```

## 9. Design tokens (Contour)

Defined once in `src/app/globals.css` (and taught to `cn` in `src/lib/utils.ts`). **Use only these.**

### Colour

| Token | Value | Use | Utilities |
| --- | --- | --- | --- |
| page | `#EEF0EE` | Page background, form fields | `bg-page` |
| surface | `#FFFFFF` | Cards, panels, menus | `bg-surface` |
| ink (text) | `#1D2B2F` | Text, icons, focus outline | `text-ink` |
| ink-muted | `#53666A` | Secondary text | `text-ink-muted` |
| action | `#3F5E73`, always with white text | Main action, selection, active tab | `bg-action text-on-action` |
| tint-sage | `#DCE8E1` | Tinted surfaces, secondary buttons, success | `bg-tint-sage` |
| tint-sand | `#E7E0D0` | Warm tinted surfaces, notes | `bg-tint-sand` |
| route-1 | `#4E7D72` | First route / city colour | `text-route-1`, `bg-route-1` |
| route-2 | `#7A5C75` | Second route colour | `text-route-2`, `bg-route-2` |
| route-3 | `#A4556A` | Third route colour, destructive buttons (white text) | `bg-route-3` |
| warning-tint | `#F1DDD9`, with warning-ink `#7A3340` text | Errors, cancelled, expired | `bg-warning-tint text-warning-ink` |
| Canvas extras: mist | `#E3E8E4` | Inactive areas, completed status | `bg-mist` |
| Canvas extras: success-ink | `#24473F` | Text on sage for "Confirmed" | `text-success-ink` |
| Canvas extras: focus-halo | `#BFD3E0` | Outer ring of the focus indicator | (built in) |

### Type

| Token | Value | Utility |
| --- | --- | --- |
| Font | Bricolage Grotesque 400 / 600 / 700 | `font-sans`, `font-normal`, `font-semibold`, `font-bold` |
| caption | 13 px | `text-caption` |
| body | 16 px | `text-body` |
| lead | 18 px | `text-lead` |
| title | 22 px | `text-title` |
| headline | 30 px | `text-headline` |
| display | 44 px | `text-display` |
| Numbers | tabular numerals for times and money | `tabular` |

### Shape, size, motion

| Token | Value | Utility |
| --- | --- | --- |
| Field radius | 16 px | `rounded-field` |
| Button radius | 18 px | `rounded-control` |
| Card radius | 28 px | `rounded-card` |
| Hero panel radius | 44 px | `rounded-panel` |
| Pill (tabs, tags) | 999 px | `rounded-pill` |
| Touch target | 44 px minimum | `h-touch`, `min-h-touch`, `size-touch` |
| Content width | 72 rem / prose 40 rem | `max-w-content`, `max-w-prose` |
| Focus | 3 px ink outline + 6 px pale-blue halo | `focus-ring` (global on `:focus-visible`) |
| Motion | only after a user action, 150 ms – 1.1 s; off with `prefers-reduced-motion` | — |

Rules: sentence case; verb-first buttons ("Search flights", "Pay EGP 24,150"); surfaces separate by tint, not outlines; tabs and tags are pills; status shows a word as well as colour; errors say what happened and how to fix it; nothing animates on scroll and cards do not lift on hover.

## 10. Known backend gaps (foundation)

- No endpoint exposes the platform currency: mirrored in `NEXT_PUBLIC_PLATFORM_CURRENCY`.
- Home map pins and from-prices are sample data: `src/features/home/sample-data.ts`.
- Home search forms are stand-ins: replace them in `src/features/home/search-forms.ts` (one line each).
