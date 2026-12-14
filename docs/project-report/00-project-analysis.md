# Fixora Project Analysis

**Project:** Fixora – An Online Home Appliance Repair Service Platform  
**Analysis scope:** Current frontend working tree and the backend solution named in the frontend README  
**Status:** Source inspection only; runtime behavior and production configuration are not inferred from source code

## 1. Scope and evidence

The frontend is the current Git workspace. Its source contains pre-existing modified and untracked files; this analysis reflects that working tree. No application source files were changed for this documentation task.

The frontend README identifies the backend solution at `FIXORA_Backend_FullAPI (1)\FIXORA\FIXORA.sln`, outside this Git workspace. The backend directory also has pre-existing modified and untracked files. There are other similarly named backend folders in Downloads; the project owner confirmed that this README-referenced FullAPI solution is the canonical source for the report.

The local database, applied migrations, active secrets, gateway credentials, deployed environment, and production infrastructure were not available for verification. The local frontend `.env` is ignored and untracked; its values were not inspected.

## 2. Reference report observations

The provided reference PDF is 74 pages. Its organization uses a formal title page, certificate of approval, acknowledgement, abstract, preliminary lists, numbered chapters, and references. Preliminary pages use Roman numerals; the contents and lists use dot leaders and page numbers. Chapter pages use a serif body face, justified paragraphs, numbered bold section headings, and figure/table captions.

The Fixora report should follow this organization and presentation style without copying the reference's project text, images, or personal details. APA 7 citations remain a separate requirement and must be applied to Fixora's own sources.

## 3. Verified architecture

### Frontend

The frontend is a Vite-built React single-page application written in TypeScript/TSX, with one legacy JavaScript API file. `src/main.tsx` mounts React Strict Mode, React Router, the authentication provider, and toast notifications. `src/App.tsx` declares public routes and lazy-loaded customer, technician, and admin routes. `vite.config.ts` configures the React and Tailwind plugins, `@` alias, development API proxy, and build chunks.

### Backend

The README-referenced solution contains five projects:

1. `FIXORA.API` — ASP.NET Core Web API controllers and startup.
2. `Fix.Authentication.Application` — application commands, queries, handlers, validators, and interfaces.
3. `Fix.Authentication.Infrastructure` — service implementations and persistence-facing operations.
4. `Fix.Shared.Domain` — entities and domain contracts.
5. `Fix.Shared.Infrastructure` — EF Core context and migrations.

The structure follows a layered Clean Architecture/CQRS style using MediatR and FluentValidation, but it is not strictly inward-only: Shared.Infrastructure references application and infrastructure projects, and some controllers call service interfaces directly rather than going through MediatR. Four additional category project directories are not entries in the inspected solution and should not be described as built solution modules.

## 4. Verified technology stack

| Area | Verified technologies |
|---|---|
| Frontend | React 19.2, TypeScript 5.9, Vite 7.3, React Router 7.18, Axios 1.19, Tailwind CSS 4.3, Radix UI |
| Frontend runtime requirement | Node.js `>=20.19`; npm scripts are present |
| Backend | ASP.NET Core / C# targeting `net8.0`; EF Core and SQL Server provider 9.0.10; MediatR 14.2; FluentValidation 9.0.1; AutoMapper 16.2; JWT Bearer 8.0.10; BCrypt.Net-Next 4.0.3 |
| Database | SQL Server provider is configured in project dependencies and EF Core source; SSMS usage is not evidenced in the repository |
| Development and API testing | Git metadata and npm scripts are present. Visual Studio, VS Code, and Postman use cannot be established solely from source. No Postman collection was identified in the frontend inventory. |

These are manifest/source versions, not confirmation of installed production versions. The backend package manifests target .NET 8 while using EF Core 9 packages; report text should state these facts rather than silently normalize the version numbers.

## 5. Implemented frontend modules and workflows

| Module | Current frontend evidence |
|---|---|
| Authentication | Login, customer registration, role-based landing routes; forgot/reset password API wrappers exist, but no corresponding UI route was found |
| Customer | Home, service booking, booking list/detail, profile, payment return, quotation approval, payment retry/reference flows |
| Technician | Dashboard, requests, jobs/detail, schedule, earnings, profile, quotation and job-status actions |
| Admin | Dashboard, applications, technicians, bookings, customers, service catalogue, payment review |
| Shared UI | Portal shell, status badges, feedback and rating components, and Radix-based UI components |
| Portfolio | Separate `/portfolio` page; informational/demo project and contact links are not evidence of implemented Fixora features |

The customer signup form is for customer accounts. Technician accounts are handled through the admin/application flow. Frontend routes and service calls show intended workflows; they do not prove successful API behavior.

The frontend has service wrappers for auth/user, categories, bookings, technicians/admin, payments/quotations, notifications, and reviews. Examples include:

- Auth: `POST /api/Auth/Login`, `/ForgotPassword`, `/ResetPassword`.
- User: registration, own profile GET/PUT, and password change.
- Bookings: customer/technician/admin reads, detail, accept, status update, and cancellation.
- Categories: list/detail and administrative create/update/status/delete operations.
- Technician/admin: profile, earnings, applications, approval/rejection/active controls, dashboard and customer data.
- Payments: visit/balance checkout and retry, provider verification, bank-reference submission/review, technician cash collection, quotation creation and approval.
- Reviews and notifications: create/list reviews and list/mark notifications.

The complete route and payload inventory should be generated from the source contracts during the corresponding report chapters rather than inferred from screenshots.

## 6. Backend features and workflows found in source

Backend source contains implementations for authentication, user/profile operations, service categories, bookings, technician applications and job operations, reviews, notifications, dashboard/customer data, advance payments, and repair quotations.

Payment source supports Khalti, eSewa, bank transfer, and cash flows. Provider verification is performed server-side; code includes idempotency handling and payment/quotation constraints. These modules may be described as implemented in the current source, but not as runtime-verified until the API and providers are exercised in an authorized environment.

No AI/ML implementation or authoritative roadmap was found. The report should not claim either. Planned versus unimplemented features must remain “not established” unless the project owner confirms them.

## 7. Database structure found in source

`ApplicationDbContext` exposes Users, Customers, ServiceCategories, Bookings, Payments, RepairQuotations, TechnicianProfiles, Reviews, and Notifications. Two migrations were found: an initial schema migration and a later payments/quotations migration. Entity source files define the records and fields; the migrations define the schema changes.

Verified migration/model constraints include:

- Payment and quotation relationships to bookings with restricted deletes.
- A unique quotation per booking and a unique review index per booking.
- Unique idempotency keys and unique provider/transaction/bank references where configured, including filtered payment indexes.
- Monetary database columns declared as `decimal(10,2)` in the payment migration.

The inspected migrations do not establish foreign-key constraints for all core user, booking, profile, and category scalar IDs. Chapter 4 documents the extracted column types, nullability, PK/FK rules, configured cardinalities, and normalization caveats from the entities, migrations, DbContext, and model snapshot. A live SQL Server instance was not inspected, so the existence/current state of these tables, constraints, or migrations in an actual database remains unverified.

## 8. Authentication and authorization

Backend source uses BCrypt password hashing, random password-reset tokens stored hashed with a 30-minute expiry, and JWT validation for issuer, audience, signature, and lifetime. Role policies exist for Admin, Technician, and Customer. Booking ownership and payment operations have server-side checks in inspected services.

Frontend bearer tokens are stored in `localStorage` and attached by the Axios interceptor. Frontend route guards are convenience controls only and must not be presented as the security boundary. No direct `innerHTML`/`dangerouslySetInnerHTML` sink was found in the frontend scan. A confirmed issue in backend source is that the password-reset email placeholder logs the raw reset token. A broader security audit previously identified other gaps; security claims in the report should distinguish controls present in code from deployment guarantees.

## 9. Build and testing evidence

Frontend scripts include `dev`, `build`, `preview`, `typecheck`, and `lint`; no frontend test script or test suite was found. The current frontend production build passed. Lint completed with no errors and seven existing `react-refresh/only-export-components` warnings. No functional test results or performance measurements are available from the source inspection.

The backend inventory found no test project/directory. A backend build was not run and build success is unconfirmed. No database migration or live endpoint was exercised. Therefore report test cases should be marked **Pending** until actually executed, and performance analysis must not invent metrics.

## 10. Screenshot availability

The actual login UI is available in the running local frontend. API-backed customer, technician, and admin screens require a running backend and suitable test accounts. Capture those screens only from the actual application when available; otherwise use clearly labeled “Screenshot pending” placeholders. Do not generate fictional screenshots.

## 11. Documentation gaps and items to confirm

- The backend README is only a heading. The frontend README contains setup and payment notes but is not a full architecture/API/database document.
- `App.tsx` contains a stale comment describing `/admin` as a placeholder even though admin routes are declared.
- A legacy `src/api/technicianApi.js` appears unused and imports an `axiosInstance` file not found in the frontend inventory.
- No OpenAPI export, Postman collection, test evidence, performance report, or production configuration was identified in the inspected frontend workspace.
- The backend's current database state, target deployment, actual runtime secrets/provider credentials, and infrastructure controls are unknown.
- The student name (Ashmita Basnet), roll number (332798), Department of Science & Technology, Gomendra Multiple College, and MCA 204: Project II / Third Semester details have been supplied.
- The affiliated university, supervisor name/designation, and submission date remain unconfirmed and are explicitly marked as placeholders.
- The project owner requested an approval-certificate page with placeholder signature fields; the draft states that it is not evidence of approval.

## 12. Suggested report workflow

1. The project owner accepted this analysis and confirmed the canonical backend folder.
2. Confirm the remaining university, supervisor, and submission-date details before final document layout.
3. Prepare the preliminary pages and Chapter 1; review accuracy and style before proceeding.
4. Build Chapters 2–8 from verified sources, keeping planned, implemented, and unverified claims distinct.
5. Generate diagrams directly from entities, routes, and workflows; add genuine screenshots or marked placeholders.
6. Record only executed test outcomes and measured performance.
7. Finalize APA 7 references and generate an editable `.docx` if a suitable local document-generation path is available.
