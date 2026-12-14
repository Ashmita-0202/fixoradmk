# Chapter 1: Introduction

## 1.1 Background of the Project

Home appliance repair involves more than diagnosing a fault. A customer needs to describe the issue, identify an appropriate service, arrange a visit, coordinate with a technician, follow the work, and understand the expected charge. When these activities are handled through separate communications, booking details and status updates may be difficult for customers, technicians, and service administrators to track consistently. Fixora addresses this workflow coordination problem through a web-based service platform.

The current source code models three user roles: Customer, Technician, and Admin. Customers can create accounts, browse service categories, request a visit, review booking information, and interact with repair quotations and payment flows. Technicians have workflows for viewing eligible requests, accepting jobs, updating job status, and submitting quotations. Administrative pages support oversight of service categories, technicians, applications, customers, bookings, and submitted bank transfers.

The frontend is a React single-page application written primarily in TypeScript. It communicates with an ASP.NET Core Web API using Axios. The backend solution targets .NET 8 and separates API, application, infrastructure, and shared domain concerns. Entity Framework Core and a SQL Server provider are present in the backend projects. The source also contains payment integrations for Khalti and eSewa, together with bank-transfer and cash workflows. Their presence in source does not establish that production credentials are configured or that live transactions have been tested.

This report describes the system as it exists in the inspected project source. Features that are planned, unavailable in the user interface, or not verified against a running backend or database are identified separately rather than presented as completed outcomes.

## 1.2 Problem Statement

The project addresses the need for a consistent workflow to manage home appliance repair requests across customers, technicians, and administrators. Without a shared workflow, the information needed to create a request, arrange a visit, assign work, communicate a repair estimate, record progress, and complete payment can be distributed across separate interactions.

Fixora's design brings these activities into one application. It must support the following requirements:

- Customers need to select a service category, provide the visit details, and review their bookings.
- Technicians need to view and manage work assigned or made available to them, record progress, and submit a repair quotation where required.
- Customers need to review and respond to a quotation before a balance payment is treated as due.
- Administrators need tools to manage service information, technician applications, bookings, and payment records.
- Access to user and booking operations must be controlled by role and by the relationship between the signed-in user and the requested record.

The project problem is therefore both functional and organizational: to implement an integrated service workflow while maintaining clear role boundaries and server-side validation. The report does not claim that all workflows have been tested in a live deployment.

## 1.3 Objectives of the Project

### 1.3.1 General Objective

To design and implement a web-based platform that coordinates home appliance repair service requests among customers, technicians, and administrators.

### 1.3.2 Specific Objectives

The specific objectives are to:

1. Provide customer account, authentication, and service-category browsing workflows.
2. Support the creation and tracking of repair bookings with requested visit details.
3. Provide technician workflows for requests, job acceptance, status updates, profile information, and repair quotations.
4. Provide administrative workflows for service categories, technician applications, customers, bookings, and payment review.
5. Represent visit and repair-balance payment workflows, including server-side verification of supported digital payment providers.
6. Organize backend functionality into API, application, infrastructure, and domain-related projects using the patterns present in the solution.
7. Document the design, database migrations, implementation evidence, and test results without asserting unverified runtime behavior.

## 1.4 Scope of the Project

The scope is limited to the features evidenced in the current frontend and the README-referenced backend solution.

### Customer scope

- Customer registration and sign-in.
- Service-category browsing.
- Visit booking and booking-status views.
- Profile management.
- Review submission where the applicable workflow permits it.
- Repair-quotation review and approval.
- Visit-fee and balance-payment workflows represented by Khalti, eSewa, bank transfer, and cash options.

### Technician scope

- Technician application and profile-related workflows.
- Requests and job views, acceptance, and status updates.
- Repair-quotation submission.
- Earnings and schedule views.
- Cash collection workflow for an assigned job where applicable.

### Administrator scope

- Dashboard and customer views.
- Service-category management.
- Technician application review, technician management, and active-status controls.
- Booking oversight.
- Bank-transfer review.

### Technical scope

The inspected frontend uses React, TypeScript, Vite, React Router, Axios, and Tailwind CSS. The backend targets .NET 8 and uses ASP.NET Core, C#, EF Core, MediatR, FluentValidation, AutoMapper, JWT authentication, and BCrypt password hashing. SQL Server is the configured EF Core provider in source. The report will document specific versions from project manifests.

Automatic geographic matching, real-time chat, AI-based fault diagnosis, predictive maintenance, and any other feature not found in the inspected source are outside the verified scope. Their status should be confirmed by the project owner before being described as planned.

## 1.5 Limitations

The following limitations apply to the current implementation evidence and to this report:

1. The backend solution is in a separate local folder and is not part of the frontend Git repository. Multiple similarly named backend folders exist; this analysis uses the FullAPI solution referenced by the frontend README.
2. A live SQL Server database was not inspected. The report can describe entity definitions and migration constraints, but cannot claim that migrations have been applied or that a deployed database matches them.
3. No frontend or backend automated test suite was found in the inspected project inventories. Functional test cases remain pending until executed.
4. A backend build and live API workflows were not verified during the source-only analysis.
5. Payment-provider source code is present, but live gateway configuration and successful real or sandbox transactions have not been confirmed.
6. Forgot-password and reset-password API functions exist, but corresponding frontend pages were not found. Notification API wrappers exist, but no corresponding user-facing notification workflow was identified in the frontend.
7. No performance benchmark, load test, or response-time measurement is available. Performance results must not be estimated or fabricated.
8. The actual deployment environment, database permissions, production TLS configuration, and operational backup procedures were not available for verification.
9. The student name, roll number, institution, department, and course details have been supplied. The affiliated university, supervisor, and submission date remain placeholders in the preliminary pages; the certificate still requires institutional approval and signatures.
