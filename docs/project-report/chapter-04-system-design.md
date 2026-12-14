# Chapter 4: System Design

This chapter documents the design represented by the backend model, the EF Core model snapshot, and the two migration files inspected for the README-referenced FullAPI solution. It describes the schema in source; it does not assert that the migrations have been applied to a live SQL Server database.

## 4.1 System Architecture Diagram

Fixora is implemented as a React single-page frontend that calls an ASP.NET Core Web API. The API uses JWT authentication and role policies. Some controller operations dispatch MediatR commands or queries through application handlers; other operations, notably payment operations, call application service interfaces directly. Infrastructure services use a unit-of-work/repository abstraction and EF Core to access SQL Server. Payment services also make HTTP requests to external payment-provider endpoints where applicable.

This is a layered architecture with Clean Architecture and CQRS elements, but it is not strictly inward-only: controller actions include direct service calls, and project references do not form a completely isolated dependency direction. The diagram shows both observed API paths rather than implying a stricter architecture.

**Figure 4.1.** Source-based Fixora system architecture.  
Diagram source: [system-architecture.mmd](./diagrams/system-architecture.mmd).

## 4.2 Entity Relationship (ER) Diagram

The database model has nine tables. The migration snapshot and explicit EF Core configuration establish database-enforced relationships only from `Payments.BookingId` to `Bookings.Id` and from `RepairQuotations.BookingId` to `Bookings.Id`. Each uses restricted delete behavior. The quotation's unique `BookingId` index limits it to at most one quotation per booking.

Other fields named like references—such as `Bookings.CustomerId`, `Bookings.ServiceCategoryId`, `Bookings.TechnicianId`, `TechnicianProfiles.UserId`, `Reviews.BookingId`, and `Notifications.UserId`—are scalar columns without corresponding foreign-key constraints in the inspected model. The unique index on `Reviews.BookingId` limits duplicate values but does not itself enforce a relationship to `Bookings`. The diagram therefore draws solid relationships only for configured foreign keys; scalar references without database constraints are listed separately in the schema notes.

**Figure 4.2.** ER diagram showing configured database foreign keys.  
Diagram source: [fixora-er-diagram.mmd](./diagrams/fixora-er-diagram.mmd).

## 4.3 Database Design (Tables and Schema)

### 4.3.1 Database Schema

The configured provider is SQL Server. `ApplicationDbContext` exposes `Users`, `Customers`, `ServiceCategories`, `Bookings`, `Payments`, `RepairQuotations`, `TechnicianProfiles`, `Reviews`, and `Notifications`. The migration history contains `InitialCreate` and `AddPaymentAndQuotation`; the latter adds `Bookings.PaymentRequired`, `Payments`, and `RepairQuotations`.

The application entities do not all use the same identifier type. `Users.Id` and `Customers.Id` are `uniqueidentifier`; the other table IDs are strings mapped to `nvarchar(450)`. The schema stores several reference-like values as strings mapped to `nvarchar(max)` even when the value is expected to identify another entity. The payment and quotation foreign keys use `nvarchar(450)` to match `Bookings.Id`.

There are also identifier-type mismatches among scalar references: `Bookings.CustomerId` is `nvarchar(max)` while both user/customer primary keys are `uniqueidentifier`; `Bookings.ServiceCategoryId` is `nvarchar(max)` while `ServiceCategories.Id` is `nvarchar(450)`; and `TechnicianProfiles.UserId` is `nvarchar(max)` while `Users.Id` is `uniqueidentifier`. These columns cannot provide the same database-enforced referential integrity as the explicit payment and quotation foreign keys.

The visit-payment service assigns the authenticated customer ID string to `Bookings.CustomerId` and parses that value as a GUID when loading the customer account from `Users`. This indicates that the booking field is used as a string representation of `Users.Id` in that workflow; the separate `Customers` table has no configured mapping to it in the inspected database model.

### 4.3.2 Table Structures

The following types and nullability are taken from the migration files and final model snapshot. `NOT NULL`/`NULL` describe the generated schema, not whether a value has been populated in any deployed database. Unless otherwise noted, string values map to `nvarchar(max)`, and `DateTime` values map to `datetime2`.

| Table | Columns and SQL types | Primary key and additional schema facts |
|---|---|---|
| `Users` | `Id uniqueidentifier NOT NULL`; `FirstName`, `LastName`, `Address`, `Phone`, `Email`, `PasswordHash nvarchar(max) NOT NULL`; `UserRole int NOT NULL`; `CreatedAt`, `UpdatedAt datetime2 NULL`; `PasswordResetToken nvarchar(max) NULL`; `PasswordResetTokenExpiry datetime2 NULL` | PK: `Id`. The inspected migration does not define a unique index on `Email`. |
| `Customers` | `Id uniqueidentifier NOT NULL`; `FirstName`, `LastName`, `Email`, `PhoneNumber`, `Address nvarchar(max) NOT NULL`; `IsActive bit NOT NULL`; `CreatedAt datetime2 NOT NULL` | PK: `Id`. No FK to `Users` is configured. |
| `ServiceCategories` | `Id nvarchar(450) NOT NULL`; `CategoryName nvarchar(max) NOT NULL`; `Description`, `IconUrl`, `EstimatedDuration nvarchar(max) NULL`; `BaseServiceCharge decimal(10,2) NOT NULL`; `IsActive bit NOT NULL` | PK: `Id`. No unique index on `CategoryName` is defined in the inspected migrations. |
| `Bookings` | `Id nvarchar(450) NOT NULL`; `CustomerId`, `ServiceCategoryId nvarchar(max) NOT NULL`; `TechnicianId nvarchar(max) NULL`; `ScheduledDate datetime2 NOT NULL`; `ScheduledTime`, `Address nvarchar(max) NOT NULL`; `Amount decimal(10,2) NOT NULL`; `Notes nvarchar(max) NULL`; `Status int NOT NULL`; `PaymentRequired bit NOT NULL DEFAULT (0)`; `CreatedAt datetime2 NOT NULL`; `UpdatedAt`, `CompletedAt datetime2 NULL` | PK: `Id`. The customer, category, and technician reference-like columns have no configured FK constraints. |
| `TechnicianProfiles` | `Id nvarchar(450) NOT NULL`; `UserId`, `Specialty`, `City nvarchar(max) NOT NULL`; `ExperienceYears int NOT NULL`; `Certification`, `RejectionReason nvarchar(max) NULL`; `ApprovalStatus int NOT NULL`; `IsActive bit NOT NULL`; `AppliedAt datetime2 NOT NULL`; `ReviewedAt datetime2 NULL` | PK: `Id`. `UserId` is not configured as an FK or unique index. |
| `Payments` (`PaymentRecord`) | `Id nvarchar(450) NOT NULL`; `BookingId nvarchar(450) NOT NULL`; `Purpose`, `Method`, `Status int NOT NULL`; `Amount decimal(10,2) NOT NULL`; `IdempotencyKey nvarchar(120) NOT NULL`; `ProviderReference nvarchar(160) NULL`; `CheckoutUrl nvarchar(max) NULL`; `TransactionId nvarchar(160) NULL`; `BankReference nvarchar(120) NULL`; `CreatedAt datetime2 NOT NULL`; `VerifiedAt datetime2 NULL` | PK: `Id`. Required FK `BookingId` references `Bookings.Id` with restricted delete behavior. Additional unique indexes are described in §4.3.4. |
| `RepairQuotations` | `Id nvarchar(450) NOT NULL`; `BookingId nvarchar(450) NOT NULL`; `LaborAmount`, `PartsAmount`, `TotalAmount`, `VisitingFeeCredit`, `AmountDue decimal(10,2) NOT NULL`; `Notes nvarchar(max) NULL`; `Status int NOT NULL`; `CreatedAt datetime2 NOT NULL` | PK: `Id`. Required FK `BookingId` references `Bookings.Id` with restricted delete behavior; `BookingId` is unique. |
| `Reviews` | `Id nvarchar(450) NOT NULL`; `BookingId nvarchar(450) NOT NULL`; `CustomerId`, `TechnicianId nvarchar(max) NOT NULL`; `Rating int NOT NULL`; `Comment nvarchar(max) NULL`; `CreatedAt datetime2 NOT NULL` | PK: `Id`. `BookingId` has a unique index but no FK constraint. |
| `Notifications` | `Id nvarchar(450) NOT NULL`; `UserId`, `Type`, `Title`, `Body nvarchar(max) NOT NULL`; `IsRead bit NOT NULL`; `CreatedAt datetime2 NOT NULL` | PK: `Id`. `UserId` has no configured FK constraint. |

Enums are stored as integers in the database. The source defines `UserRole` as Admin `1`, Technician `2`, Customer `3`; `BookingStatus` as Pending `0`, Scheduled `1`, InProgress `2`, Completed `3`, Cancelled `4`, AwaitingPayment `5`; `PaymentPurpose` as VisitFee `0` and Balance `1`; `PaymentMethod` as Khalti `0`, Esewa `1`, BankTransfer `2`, Cash `3`; `PaymentStatus` as Pending `0`, PendingVerification `1`, PendingCollection `2`, Succeeded `3`, Failed `4`, Cancelled `5`; and quotation status as PendingCustomerApproval `0`, Approved `1`, Rejected `2`. `TechnicianApprovalStatus` is Pending `0`, Approved `1`, Rejected `2`.

These are source-defined enum values; there is no corresponding set of SQL `CHECK` constraints in the inspected migrations. A database row containing another integer could therefore be stored unless application logic or an external database constraint prevents it.

### 4.3.3 Normalization (1NF, 2NF, 3NF)

**First Normal Form (1NF).** The inspected tables store attributes in individual columns and do not define repeating column groups or collection-valued columns. Fields such as `ScheduledTime`, `EstimatedDuration`, and `Notes` are stored as strings; their semantic contents are not decomposed into further structured attributes by the schema. On this basis, the table shapes are consistent with a basic 1NF design.

**Second Normal Form (2NF).** Each table uses a single-column primary key, so there are no composite primary keys with a partial-key dependency visible in the schema. This removes the usual partial-dependency concern, but does not by itself prove that all business dependencies are correctly represented.

**Third Normal Form (3NF).** Full 3NF cannot be asserted solely from the current source. `Users` and `Customers` hold overlapping person attributes (`FirstName`, `LastName`, `Email`, and address/phone data) without a database relationship between the records. `RepairQuotations.TotalAmount` is calculated from labor and parts amounts, and `AmountDue` is calculated from the total and visiting-fee credit in the entity constructor; all are persisted as separate mutable columns. These choices may create update inconsistencies if values are changed independently. Whether they are intentional denormalizations should be confirmed against the business rules and checked in application tests.

The scalar reference columns without foreign keys also mean referential integrity cannot be established by the database for several domain associations. The current schema should therefore be described as having normalized relational tables with important integrity gaps, rather than as proven to satisfy 3NF in all respects.

### 4.3.4 Database Constraints (PK, FK, Unique, Not Null)

**Primary keys.** Every table has a primary key named `Id`. `Users.Id` and `Customers.Id` are `uniqueidentifier`; the remaining IDs are `nvarchar(450)`. The source generates string IDs in application code for entities inheriting from `Entity`; the user/customer IDs are modeled as GUIDs.

**Foreign keys.**

| Dependent table and column | Referenced table and column | Nullability | Delete behavior |
|---|---|---|---|
| `Payments.BookingId` | `Bookings.Id` | Required | Restrict |
| `RepairQuotations.BookingId` | `Bookings.Id` | Required | Restrict |

The inspected model does not configure FKs for `Bookings.CustomerId`, `Bookings.ServiceCategoryId`, `Bookings.TechnicianId`, `TechnicianProfiles.UserId`, `Reviews.BookingId`, `Reviews.CustomerId`, `Reviews.TechnicianId`, or `Notifications.UserId`. Several of these fields are required values and are used as domain references, but they remain unenforced scalar columns at the database level.

**Unique indexes.**

| Table | Indexed column(s) | Constraint behavior |
|---|---|---|
| `Reviews` | `BookingId` | Unique; permits at most one row with a given booking value, without validating that the booking exists. |
| `RepairQuotations` | `BookingId` | Unique and also an FK to `Bookings`; permits at most one quotation per booking. |
| `Payments` | `IdempotencyKey` | Unique; required, maximum length 120. |
| `Payments` | `ProviderReference`, `TransactionId`, `BankReference` | Each has a unique filtered index applying only when its respective value is non-null. Maximum lengths are 160, 160, and 120. |
| `Payments` | `(BookingId, Purpose)` with filter `[Status] = 3` | Unique among succeeded payments for a booking and purpose. |
| `Payments` | `(BookingId, Purpose)` with filter `[Status] < 3` | Unique among active/nonterminal payments according to the configured status filter. |

No unique email index, rating-range `CHECK`, or arithmetic `CHECK` for quotation amounts was found in the inspected migrations/model configuration. Any validation of those values depends on application logic or constraints outside the inspected schema.

**Nullability and defaults.** Non-nullable fields are marked `NOT NULL` in the migration snapshot. Nullable C# properties map to nullable database columns. `Bookings.PaymentRequired` has a database default of `false`; no other column default was identified in the inspected migrations. The deployed database may differ because its migration state was not checked.

## 4.4 UML Diagrams

### 4.4.1 Class Diagrams

The class diagram represents the principal domain entities and enumerations. Solid links indicate configured database foreign keys. Dashed dependencies indicate scalar ID references present in the model but not enforced as FKs by the inspected schema.

**Figure 4.3.** Domain class diagram with database-enforced and scalar-reference relationships distinguished.  
Diagram source: [fixora-class-diagram.mmd](./diagrams/fixora-class-diagram.mmd).

### 4.4.2 Sequence Diagrams

The sequence diagrams describe two important source-defined interactions: starting and verifying a visit-fee payment, and accepting a job followed by quotation submission and customer approval. They show the controller/service paths found in the code: the payment controller delegates directly to `IPaymentServices`, while job acceptance/status operations are dispatched through MediatR handlers to booking services.

**Figure 4.4.** Visit booking and payment initiation/verification sequence.  
Diagram source: [sequence-visit-payment.mmd](./diagrams/sequence-visit-payment.mmd).

**Figure 4.5.** Technician job acceptance and quotation approval sequence.  
Diagram source: [sequence-job-quotation.mmd](./diagrams/sequence-job-quotation.mmd).

The diagrams describe source-level message flow only. They are not evidence of live gateway responses, applied database constraints, or successful end-to-end execution.
