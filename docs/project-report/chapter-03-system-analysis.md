# Chapter 3: System Analysis

## 3.1 Feasibility Study

This feasibility assessment is based on the inspected frontend and the README-referenced backend source. It evaluates whether the source describes a viable system; it is not evidence that a production deployment, database, or external payment account is operational.

| Feasibility area | Assessment | Evidence and limitation |
|---|---|---|
| Technical | The selected technologies and source structure provide a technically plausible web application. The frontend is a React/TypeScript SPA; the backend targets ASP.NET Core .NET 8 and configures EF Core with SQL Server. The API also contains JWT authentication and role policies. | The frontend production build was previously verified. The backend build, live API, SQL Server connection, migrations against a live database, and payment-provider credentials were not verified. |
| Operational | The source provides separate customer, technician, and administrator workflows for booking and service management. This role separation is consistent with the intended repair-service process. | Users require working API connectivity and suitable accounts. No operational deployment, staff training, support process, or user-acceptance results were supplied. |
| Economic | The project uses commonly available web-development frameworks and libraries, but this alone is insufficient to calculate implementation or operating costs. | Hosting, domain, database licensing, payment-provider charges, maintenance effort, and development labour costs were not provided. Economic feasibility remains to be confirmed by the project owner. |
| Schedule | The repository contains substantial implementation source across the frontend and backend. | No approved project schedule, milestones, effort estimates, or completion dates were found. Schedule feasibility cannot be assessed from source alone. |
| Legal and organizational | The application handles personal, address, booking, and payment-related records; deployment therefore requires suitable privacy, security, payment, and organizational review. | No legal assessment, privacy notice, retention policy, payment-provider agreement, or institutional approval evidence was available. Compliance is not claimed by this report. |

Overall, technical feasibility is supported at the source-structure level. Operational readiness is plausible but unverified. Economic, schedule, and legal feasibility need project-owner and deployment information before they can be given a conclusive rating.

## 3.2 System Requirements

The requirements below are derived from routes, controller actions, authorization attributes, and application forms in the inspected source. “Present in source” means that a corresponding implementation was located; it does not mean that the workflow passed a runtime test.

### 3.2.1 Hardware Requirements

The repository does not specify minimum CPU, memory, storage, or server capacity. These values depend on the selected hosting environment, expected concurrency, database size, logging, and backup policy and must be confirmed before deployment.

| Component | Requirement or status |
|---|---|
| Client device | A computer, tablet, or smartphone capable of running a supported modern web browser. This is a general access requirement; a browser compatibility matrix is not specified in the source. |
| Network | Network access between the browser and the deployed frontend/API is required for server-backed authentication, catalogue, booking, and account functions. |
| Development workstation | Must support the Node.js/npm frontend toolchain and the .NET SDK appropriate to the backend's `net8.0` target. Exact workstation specifications are not stated. |
| API/database host | Must support the ASP.NET Core API and a SQL Server instance reachable through the configured connection string. CPU, RAM, disk, redundancy, and backup sizing are deployment decisions not documented in the repository. |

**Hardware specification status:** Exact minimum and recommended configurations are pending confirmation from the project owner or deployment administrator; no numerical specifications are asserted here.

### 3.2.2 Software Requirements

| Software or dependency | Source-verified requirement/status |
|---|---|
| Frontend runtime and build | React and TypeScript application built with Vite. The frontend `package.json` specifies Node.js `>=20.19.0` for its npm toolchain. |
| Frontend routing and HTTP | React Router is used for client-side routes; Axios service modules communicate with the API. |
| Backend runtime | ASP.NET Core Web API targeting `net8.0`, written in C#. |
| Backend persistence | Entity Framework Core and the SQL Server provider are configured. The SQL Server engine version is not identified in the inspected source. |
| Application patterns and validation | MediatR, FluentValidation, and AutoMapper dependencies are present in the backend solution. |
| Authentication | JWT Bearer authentication, role policies, and BCrypt password hashing are present in backend source. |
| Styling and interface components | Tailwind CSS and Radix UI-based components are present in the frontend. |
| API documentation/testing interface | Swagger/OpenAPI middleware is enabled for the backend Development environment. A Postman collection was not identified. |
| Source control | Git metadata is present for the frontend repository. Specific IDE use, SSMS use, and other local tools are not established by source. |
| External services | Khalti and eSewa payment workflows, bank-transfer review, and cash collection are represented in code. Provider credentials and live/sandbox availability are unverified. |

Dependency versions should be taken from the final package manifests and lock files when the submission document is assembled. Package declarations do not establish the version installed in a production environment.

### 3.2.3 Functional Requirements

The following requirements describe the capabilities represented in source. Their implementation status is explicitly limited to code inspection.

| ID | Actor | Functional requirement | Source evidence / status |
|---|---|---|---|
| FR-01 | Visitor | The system shall allow a visitor to sign in and a customer to register. | Login and signup routes and corresponding authentication/user API operations are present in source. Runtime result not verified. |
| FR-02 | Visitor / customer | The system shall allow users to browse available service categories and inspect category details. | Public category-list and category-detail API actions and customer booking UI are present. |
| FR-03 | Customer | The system shall allow the customer to create a repair request by selecting a service, preferred date and time, address, and optional notes. | Customer booking form and booking/payment request contracts are present. |
| FR-04 | Customer | The system shall support starting and reviewing the visit-fee payment process for a repair request. | Payment controller exposes visit-payment creation and retrieval; the UI presents Khalti, eSewa, bank-transfer, and cash choices. Actual provider operation is unverified. |
| FR-05 | Customer | The system shall allow the customer to view their bookings and an individual booking, and to request cancellation where permitted. | Customer booking-list/detail routes and customer-scoped API actions are present. Cancellation is implemented as an API action; runtime behavior is unverified. |
| FR-06 | Technician | The system shall allow an eligible technician to view unassigned job requests and accept a request. | Technician request UI and technician-authorized job-request/accept actions are present. |
| FR-07 | Technician | The system shall allow a technician to view their jobs and update job status. | Technician job/dashboard routes and API actions for assigned jobs and status changes are present. |
| FR-08 | Technician | The system shall support a technician submitting a repair quotation for a booking. | Technician-authorized quotation creation action and technician job detail workflow are present. |
| FR-09 | Customer | The system shall allow the customer to view a repair quotation and submit an approval decision, with a balance-payment flow where applicable. | Quotation retrieval/approval and balance retry operations are present. Runtime result not verified. |
| FR-10 | Customer | The system shall allow a customer to manage their profile and submit a review for a completed service, where eligible. | Profile read/update and customer-authorized review submission operations are present. |
| FR-11 | Technician | The system shall allow a technician to manage profile information and view earnings-related information. | Technician profile and earnings routes/API actions are present. |
| FR-12 | Administrator | The system shall allow an administrator to create, update, activate/deactivate, and delete service categories. | Administrator-authorized category management actions are present. |
| FR-13 | Administrator | The system shall allow an administrator to review technician applications and manage technician records/status. | Admin application and technician pages and protected backend operations are present. |
| FR-14 | Administrator | The system shall allow an administrator to view customer and booking information and review submitted bank transfers. | Admin pages and corresponding protected API actions are present. |
| FR-15 | Technician / administrator | The system shall support technician cash collection and administrator review of bank-transfer payments. | Payment controller exposes technician cash collection and admin bank-transfer review actions. |
| FR-16 | Authenticated user | The system shall provide access to notification-related operations. | An authenticated notification API controller and frontend service wrapper are present; a complete notification UI workflow was not identified. |

Reset-password API operations are also present. The inspected frontend does not contain corresponding forgot/reset password routes, so the end-to-end user-facing capability is incomplete in the current frontend.

### 3.2.4 Non-Functional Requirements

The table separates quality characteristics visible in the source from operational targets that have not been established.

| ID | Quality characteristic | Requirement or observation | Evidence status |
|---|---|---|---|
| NFR-01 | Authentication | Protected API operations shall require a valid authenticated identity. | JWT Bearer authentication and `[Authorize]` attributes are present in backend source; live enforcement was not tested. |
| NFR-02 | Authorization | Privileged functions shall be restricted by role, and user-specific operations shall enforce record ownership and eligibility. | Admin, Technician, and Customer policies are present. A source security review identified a gap in technician eligibility/booking-data access for pending or inactive technicians; this requirement is therefore only partially met in the inspected source. No penetration or authorization test was run for this report. |
| NFR-03 | Data validation | API input shall be validated and invalid application requests should return an appropriate client error. | FluentValidation and validation-pipeline handling are present in the backend. Coverage of every input and actual response behavior were not verified. |
| NFR-04 | Data integrity | Payment-related operations should avoid duplicate processing and preserve booking/payment relationships. | Idempotency-key contracts and payment/quotation constraints are present in source. Database deployment state and concurrent runtime behavior are unverified. |
| NFR-05 | Usability | Role-specific screens should expose workflows and feedback appropriate to customers, technicians, and administrators. | Separate portals, form feedback, loading/error states, and status views are present in the frontend. No usability study was conducted. |
| NFR-06 | Maintainability | Frontend routes and backend responsibilities should be organized into identifiable modules/layers. | Route-based frontend modules and multiple backend projects are present. The architecture is layered but not strictly inward-only, as noted in Chapter 1 analysis. |
| NFR-07 | Performance | The system should provide acceptable response times under its intended workload. | No measurable response-time target, benchmark, or load-test result was supplied. Performance is not evaluated in this report. |
| NFR-08 | Availability and recovery | The deployed service should have defined availability, backup, and recovery objectives. | No SLA, monitoring, backup schedule, or recovery procedure was found. Values require deployment-owner confirmation. |
| NFR-09 | Compatibility | The frontend should work with the browsers and devices selected for deployment. | A frontend browser/device support matrix was not found. Compatibility testing remains pending. |
| NFR-10 | Privacy and payment protection | Personal and payment-related information should be handled according to the applicable privacy and payment requirements. | Source includes authentication and server-side payment operations, but no compliance assessment or production-control evidence was supplied. |

## 3.3 System Flow / Workflow

The primary workflow starts when a customer selects a service category and provides visit details. The frontend sends the checkout request with a selected payment method; the API/payment service controls payment initiation and verification. The booking form does not send a trusted payment amount as the source of truth: the server derives the visit amount from the selected category.

For Khalti and eSewa, the customer is directed to the provider flow and the backend has provider-verification operations. For bank transfer, the customer submits a transfer reference and an administrator reviews it. For cash, the technician has a collection operation. After a booking is eligible for technician work, a technician can accept it, update job status, and submit a repair quotation. The customer can inspect and approve the quotation and proceed through the balance-payment flow. The source does not establish a complete customer-facing resolution path for a rejected quotation, so that branch is not specified here. A customer may submit a review after service completion where eligible.

These are source-defined paths, not verified end-to-end execution results. Exact state-transition rules and any exceptional paths depend on backend service logic and must be tested against a running API and database.

**Figure 3.1.** Source-grounded high-level workflow for a repair booking.  
Diagram source: [booking-workflow.mmd](./diagrams/booking-workflow.mmd).

## 3.4 Use Case Diagram

Figure 3.2 summarizes the primary user interactions represented in the route and controller source. The payment gateway is shown only for the Khalti/eSewa provider interaction; bank transfers are submitted for administrator review, and cash collection is represented as a technician operation. The diagram does not imply that every use case has passed runtime testing.

**Figure 3.2.** Use case view of Fixora's source-defined actors and functions.  
Diagram source: [use-case-system-analysis.mmd](./diagrams/use-case-system-analysis.mmd).
