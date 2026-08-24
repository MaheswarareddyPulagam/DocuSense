import fs from 'fs';
import path from 'path';
import { jsPDF } from 'jspdf';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const targetDir = path.join(__dirname, '..', 'public', 'samples');
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

// 1. Generate Sample AI Proposal PDF
const pdf1 = new jsPDF();
pdf1.setFontSize(18);
pdf1.text("Autonomous Multi-Agent Architecture for Enterprise Systems", 14, 22);
pdf1.setFontSize(11);
pdf1.text("DeepMind Systems Research Team | August 2026", 14, 30);
pdf1.setLineWidth(0.5);
pdf1.line(14, 34, 196, 34);

const text1 = `1. Executive Summary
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
- Granular Human-in-the-Loop (HITL) approval gates are mandated for all schema migrations and production deployment operations.`;

const lines1 = pdf1.splitTextToSize(text1, 180);
pdf1.setFontSize(9.5);
pdf1.text(lines1, 14, 42);
fs.writeFileSync(path.join(targetDir, 'sample-ai-proposal.pdf'), Buffer.from(pdf1.output('arraybuffer')));
console.log('Created sample-ai-proposal.pdf');

// 2. Generate Sample Financial Report PDF
const pdf2 = new jsPDF();
pdf2.setFontSize(18);
pdf2.text("Q3 2026 Global SaaS Financial & Operations Brief", 14, 22);
pdf2.setFontSize(11);
pdf2.text("Prepared for: Board of Directors | September 2026", 14, 30);
pdf2.setLineWidth(0.5);
pdf2.line(14, 34, 196, 34);

const text2 = `I. Executive Financial Overview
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

IV. Guidance & Strategic Imperatives for Q4
- Full-year ARR target is revised upward to $162.0M - $165.0M.
- Expansion into the Asia-Pacific territory is scheduled to commence in November 2026 with regional sales hubs in Tokyo and Singapore.
- Finalize SOC 2 Type II and ISO 27001 renewal audits by end of October.`;

const lines2 = pdf2.splitTextToSize(text2, 180);
pdf2.setFontSize(9.5);
pdf2.text(lines2, 14, 42);
fs.writeFileSync(path.join(targetDir, 'sample-financial-report.pdf'), Buffer.from(pdf2.output('arraybuffer')));
console.log('Created sample-financial-report.pdf');
