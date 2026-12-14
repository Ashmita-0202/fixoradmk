# Chapter 2: Literature Review

## 2.1 Study of Existing Systems

This review considers three relevant system models: direct/manual repair coordination, general digital platforms that connect different participant groups, and repair within the wider product-life-cycle context. It is a conceptual comparison for Fixora, not a market survey of Nepalese providers or a benchmark of named commercial applications. No competitor study or user-interview dataset was present in the inspected project materials.

### Direct and manual service coordination

In a direct-coordination model, a customer may contact a repair provider through personal referrals, telephone calls, or other one-to-one communication. This model can be simple for a small number of jobs, but it does not by itself provide a shared application record for service categories, schedules, assigned technicians, estimates, and status history. This is used here as a workflow baseline for requirements analysis; it is not presented as a measured description of repair businesses in Nepal.

### General digital platforms

Digital-platform research describes systems that coordinate interactions among distinct participant groups. Parker and Van Alstyne (2005) model two-sided network effects and discuss how design choices can influence participation across provider and consumer sides. De Reuver et al. (2018) describe digital platforms as socio-technical systems and identify their architecture, industry setting, and institutional context as important areas of study. The Organisation for Economic Co-operation and Development (OECD, 2019) published an examination of online platforms and their role in digital transformation.

These works provide a conceptual basis for studying Fixora as more than a collection of web pages: its value depends on how customer, technician, and administrative workflows connect. They are general platform studies, however, and do not evaluate Fixora or establish which features are present in any local appliance-repair marketplace.

### Repair and product-life-cycle context

Repair services also sit within a wider sustainability context. The Global E-waste Monitor 2024 reports that 62 million tonnes of electronic waste were generated globally in 2022 and that 22.3% of that year's e-waste mass was documented as formally collected and recycled. The report identifies limited repair options and shorter product life cycles among factors contributing to the e-waste challenge (International Telecommunication Union [ITU] & United Nations Institute for Training and Research [UNITAR], 2024). These figures are global; they are not statistics for Nepal and do not measure Fixora's environmental impact.

The report provides a reason to consider repair access as a socially relevant service domain. A booking platform alone does not guarantee that an appliance will be repaired, extend its useful life, or reduce e-waste. Such outcomes would require operational and environmental evidence beyond the current project source.

### Service quality and information uncertainty

Choosing a repair provider can involve uncertainty about service quality, price, and the suitability of a technician. Akerlof's (1970) analysis of quality uncertainty and information asymmetry offers a general economic framework for understanding why one party may have less information than another. Applying that framework to repair booking is a design rationale, not a Fixora-specific empirical finding.

Profiles, reviews, booking records, and written quotations can make some service information easier to inspect. Their presence does not independently prove quality or eliminate uncertainty; their reliability depends on accurate data, appropriate verification, and responsible platform operation.

## 2.2 Drawbacks of Existing Systems

The following limitations are design concerns relevant to the system problem. Except where attributed to a cited study or report, they are not claims about every existing repair provider or platform.

1. **Fragmented coordination:** When service details are exchanged through separate conversations, the customer, technician, and administrator may not share one consistent record of the request, schedule, estimate, or progress. A centralized booking history is therefore a requirement for the proposed workflow.
2. **Information asymmetry:** Customers may have difficulty evaluating provider suitability or expected service cost before work begins. The general quality-uncertainty framework discussed by Akerlof (1970) supports treating this as a design concern, while actual Fixora outcomes would need user research to assess.
3. **Workflow mismatch:** A general-purpose marketplace can support discovery or transactions but may not represent every step required by a repair job, such as technician approval, job acceptance, a repair quotation, customer approval, and payment verification. Platform design depends on the system's scope and context (de Reuver et al., 2018); this observation should not be read as a claim that all marketplaces lack these features.
4. **Limited traceability:** Without persistent booking and status records, it can be harder for participants to understand the current state of a request or review previous actions. Fixora includes source-level booking and status workflows intended to address this concern; their effectiveness has not been measured.
5. **Repair access is not an environmental outcome by itself:** The Global E-waste Monitor identifies limited repair options as one factor in the wider e-waste challenge (ITU & UNITAR, 2024). A digital platform may help organize repair requests, but its contribution to product-life extension or waste reduction would require separate evidence.

## 2.3 Proposed System

Fixora is a role-based web application that organizes home appliance repair workflows for Customers, Technicians, and Admins. The current frontend source provides customer registration and sign-in, service-category browsing, visit booking, booking history, profile management, quotation review, and payment-related pages. Technician pages support requests, job status, schedules, earnings, and quotations. Administrative pages support service-category management, technician applications and profiles, customers, bookings, dashboard information, and submitted bank transfers.

The frontend is a React and TypeScript single-page application. It calls a separate ASP.NET Core Web API targeting .NET 8. The backend solution uses EF Core with a SQL Server provider and is arranged into API, application, infrastructure, and shared-domain projects. MediatR and FluentValidation are present in the application layer. The inspected source contains role policies and ownership-related checks; the frontend route guards are not treated as a security boundary.

The source also represents visit-fee and balance-payment workflows using Khalti, eSewa, bank transfer, and cash. Provider verification is implemented in backend source. Payment credentials, live provider availability, and end-to-end transactions have not been verified. Consequently, this chapter describes those workflows as present in source rather than asserting production readiness.

## 2.4 Advantages of the Proposed System

The following are expected design advantages of the implemented workflow, not measured results:

- **Shared booking record:** Customers and service staff can work from booking information represented in a common application and API.
- **Role-oriented workflows:** Customer, technician, and administrator pages provide different actions suited to each role. Actual access control must continue to be enforced by the API.
- **Job progress and quotation flow:** Technician job actions and customer quotation approval provide explicit workflow steps between initial booking and repair completion.
- **Administrative oversight:** The source includes pages for service categories, technician applications, customer records, bookings, and payment review.
- **Payment verification path:** Backend code represents provider verification and payment state transitions rather than relying solely on a browser success screen.
- **Potentially improved traceability:** Recorded requests, status changes, quotations, and payment records can support review of a service interaction. The project has not yet supplied an audit study or performance measurements establishing the size of this benefit.
- **Repair-service access as a design focus:** Fixora organizes repair requests rather than presenting itself as a general marketplace. No environmental impact is claimed without measurement.

The advantages above follow from source-level features and design intent. Confirmation of usability, service quality, adoption, transaction success, and environmental outcomes requires testing with actual users and a verified deployment.
