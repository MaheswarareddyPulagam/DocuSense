import { SampleDocumentItem } from '@/types';

export const SAMPLE_DOCUMENTS: (SampleDocumentItem & { sampleText: string })[] = [
  {
    id: 'sample-research',
    title: 'Enterprise AI Agent Systems Architecture',
    description: 'A deep-dive technical proposal on scaling autonomous multi-agent developer workflows.',
    type: 'pdf',
    fileName: 'Enterprise_AI_Agent_Architecture_Proposal.pdf',
    filePath: '/samples/sample-ai-proposal.pdf',
    badge: 'Technical Proposal',
    iconName: 'file-text',
    sampleText: `Title: Autonomous Multi-Agent Architecture for Enterprise Software Engineering
Author: DeepMind Systems Research Team
Date: August 2026

1. Executive Summary
The rapid evolution of Large Language Models (LLMs) has transitioned software engineering from manual syntax writing to high-level system orchestration. This proposal presents an enterprise-grade multi-agent architecture designed to automate repetitive coding cycles, continuous integration triage, and comprehensive vulnerability auditing. Our preliminary benchmarks indicate a 42.8% reduction in cycle latency and a 31.4% improvement in automated test coverage across 1,200 microservices.

2. Problem Statement & Operational Bottlenecks
Modern distributed microservices introduce immense cognitive overhead for engineering teams. Developers spend up to 45% of their working hours navigating dependency graphs, resolving merge conflicts, and deciphering ambiguous legacy documentation rather than authoring core business logic. Current single-shot code generation models lack the contextual awareness necessary to reason over multi-repository architectures and fail to guarantee backward compatibility during major refactors.

3. Proposed Multi-Agent System Architecture
We propose a three-tiered agent orchestration framework comprising:
- Orchestrator Agent: Decomposes complex feature tickets into topological dependency graphs and assigns subtasks to specialized worker nodes.
- Static Analysis & Verification Agent: Validates generated AST trees against company style guides, typing constraints, and semantic contracts prior to runtime execution.
- Sandboxed Execution & Regression Agent: Spins up ephemeral isolated container environments to execute unit, integration, and fuzz tests against simulated real-world traffic.

4. Performance Benchmarks & Empirical Findings
During our 90-day pilot testing across 8 internal engineering teams:
- Pull request turnaround time decreased from an average of 4.2 days to 1.1 days.
- Mean time to detect and patch high-severity CVE vulnerabilities dropped by 74%.
- Test flakiness triage accuracy achieved 96.2% precision compared to manual human review.
- System compute overhead consumed approximately 18% less inference tokens through specialized context-caching strategies.

5. Risk Mitigation & Security Compliance
Deploying autonomous agentic loops in production necessitates strict security boundaries:
- Air-gapped container sandboxing prevents arbitrary network calls during test execution.
- Deterministic token budgeting and cost capping mechanisms prevent unbounded recursion loops.
- Granular Human-in-the-Loop (HITL) approval gates are mandated for all schema migrations and production deployment operations.

6. Conclusion & Roadmap for Deployment
The autonomous agent framework demonstrates significant operational efficiency gains without compromising software quality or security guarantees. Next steps include rolling out Phase 2 across the core platform infrastructure by Q4 2026, integrating real-time telemetry anomaly detectors, and releasing an open-source evaluation benchmark for enterprise code intelligence.`,
  },
  {
    id: 'sample-financial',
    title: 'Q3 Global SaaS Financial & Operations Brief',
    description: 'Quarterly financial report detailing ARR growth, customer acquisition costs, and margin expansion.',
    type: 'pdf',
    fileName: 'Q3_2026_Global_Financial_Report.pdf',
    filePath: '/samples/sample-financial-report.pdf',
    badge: 'Financial Report',
    iconName: 'file-spreadsheet',
    sampleText: `Quarterly Financial Performance & Operations Review - Q3 Fiscal Year 2026
Prepared for: Board of Directors & Executive Leadership
Date: September 15, 2026

I. Executive Financial Overview
We are pleased to report strong financial performance for the third quarter of fiscal year 2026. Total Annual Recurring Revenue (ARR) reached $148.5 million, representing a 28.4% year-over-year expansion. Non-GAAP operating margin expanded by 340 basis points to 22.1%, driven by disciplined cloud infrastructure cost optimization and higher gross retention among enterprise tier clients.

II. Revenue Breakdown by Segment
- Enterprise Platform Subscriptions: Generated $94.2M (63.4% of total revenue), exhibiting a 34% YoY growth trajectory.
- Mid-Market & Growth Tier: Generated $41.8M (28.1% of total revenue), showing steady 19% YoY growth.
- Professional Services & Implementation: Accounted for $12.5M (8.5% of total revenue), maintaining neutral margins while onboarding key strategic accounts.

III. Customer Success & Unit Economics
- Net Dollar Retention (NDR) rate remained robust at 124%, demonstrating significant upsell adoption of AI automation add-ons.
- Customer Acquisition Cost (CAC) payback period improved from 14.2 months in Q2 to 11.8 months in Q3.
- Monthly Gross Churn remained at a historical low of 0.52%, supported by the introduction of automated workflow monitoring tools.
- Total Enterprise Customers with ARR > $100k increased from 310 accounts to 384 accounts.

IV. Infrastructure & Operating Expenditures
Capital expenditures totaled $8.4 million, focused on expanding our European data residency regions in Frankfurt and Dublin. Research & Development expenses represented 24% of revenue, aligning with strategic investments in multimodal model fine-tuning and sub-second query indexing. General & Administrative costs declined by 1.8% as administrative workflows were automated.

V. Guidance & Strategic Imperatives for Q4
- Full-year ARR target is revised upward to $162.0M - $165.0M.
- Expansion into the Asia-Pacific territory is scheduled to commence in November 2026 with regional sales hubs in Tokyo and Singapore.
- Finalize SOC 2 Type II and ISO 27001 renewal audits by end of October.
- Deliver on the planned Enterprise Security Suite release before the annual Global Customer Summit.`,
  },
  {
    id: 'sample-scanned',
    title: 'Scanned Medical Equipment Inspection Report',
    description: 'Scanned maintenance log and certification sheet testing OCR extraction accuracy.',
    type: 'image',
    fileName: 'Scanned_Equipment_Certification_Log.png',
    filePath: '/samples/sample-scanned-log.png',
    badge: 'Scanned Image OCR',
    iconName: 'image',
    sampleText: `INSPECTION CERTIFICATE & MAINTENANCE LOG
DEPARTMENT OF BIOMEDICAL ENGINEERING & CLINICAL SAFETY
Facility: Metro Health Central Hospital - Diagnostic Wing
Inspection Reference ID: BIO-2026-88941
Date of Inspection: August 12, 2026
Lead Inspector: Dr. Eleanor Vance, Senior Biomedical Engineer

1. Equipment Identification
Device Description: High-Resolution Magnetic Resonance Imaging (MRI) 3.0T Scanner
Manufacturer: QuantumMed Systems Inc.
Model Number: QM-3000X
Serial Number: SN-99482-B7
Operating Software Version: 4.8.2-Patch3

2. Physical and Electrical Safety Verifications
- Cryogen Helium Level: 98.4% (Nominal threshold > 90.0%) - PASSED
- Primary RF Shielding Integrity: 120 dB attenuation @ 127.7 MHz - PASSED
- Emergency Magnet Quench Circuit Verification: Tested and verified operational - PASSED
- Ground Resistance: 0.04 Ohms (Limit < 0.1 Ohms) - PASSED
- Patient Table Mechanical Traverse & Positioning Sensor Accuracy: +/- 0.3mm tolerance - PASSED

3. Image Quality & Signal-to-Noise Ratio (SNR) Calibration
Calibration testing was performed utilizing the Standard ACR Large Phantom:
- High Contrast Spatial Resolution: 1.0mm holes clearly resolved in all quadrants.
- Geometric Distortion: Maximum deviation observed was 0.8mm (Tolerance: < 2.0mm).
- Signal-to-Noise Ratio (SNR): Measured at 245.2 (Exceeds manufacturer baseline of 220.0).
- Slice Thickness Accuracy: 5.0mm nominal measured at 4.96mm - PASSED.

4. Observed Maintenance Findings & Corrective Actions
- Routine coolant pump filter replaced due to minor particulate accumulation.
- Gradient amplifier cooling line inspected; no fluid leakage detected.
- Software security patch SEC-2026-08 applied successfully to prevent telemetry buffer overrun.

5. Final Certification Status
The above referenced equipment has fulfilled all statutory regulatory standards and manufacturer performance specifications. It is hereby certified for full clinical diagnostic usage until August 12, 2027.`,
  },
];
