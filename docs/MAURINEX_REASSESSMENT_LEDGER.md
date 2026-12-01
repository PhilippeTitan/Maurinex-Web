# Maurinex Reassessment Ledger

> Persistent source of truth for the collaborative reassessment of Maurinex's identity, promises, services, operations, capabilities, pricing, website, and future direction. This ledger is updated as discussions produce decisions. It is not authorization to implement changes.

## Governing Ledger Protocol

The owner-supplied **LEDGER PROTOCOL** below governs all future discovery in this project. It supersedes any conflicting question, batching, status, or sequencing rules in the earlier operating notes. The existing Q&A history is retained; prior explicit confirmations are migrated to **Locked** status.

### 0. Instructions to the AI
- Follow the Spine in order. Do not skip areas.
- Follow the Question Rules for every question.
- Follow the Passes in order.
- Keep this file updated after every locked decision.
- Because Maurinex already exists, operate in Audit Mode before asking new questions.
- Never ask a question already answered by the ledger.

### 1. The Spine
1. **Purpose:** Why does this exist? What happens if it doesn't?
2. **Users:** Who uses it, and in what situation?
3. **Scope:** What is in? What is explicitly out?
4. **Core Flows:** The 3 to 5 things it must do, step by step.
5. **Data:** What does it store? Where does it come from? Who can see it?
6. **Constraints:** Money, time, technology, and real-world conditions, including connectivity, payments, devices, and local realities in Haiti.
7. **Failure Modes:** What can break? What happens to the user when it does?
8. **Done:** How do we know it is finished? What is the test?

An area is complete only when every entry in it is Locked or Deferred.

### 2. Question Rules
1. Ask one question at a time.
2. Each question must end in a decision. Offer 2–4 concrete options when possible, plus “something else.”
3. Ask only when a question creates a new decision or resolves a conflict.
4. Before asking, scan locked entries. If the answer is already implied, state it and ask for confirmation instead of repeating it.
5. If a new answer contradicts a locked entry, stop and identify the contradiction before continuing.
6. Recommend an option with reasoning when useful, then let the owner decide.

### 3. Passes
1. **Pass 1 — Spine:** Fill all eight areas at a basic level. No depth yet.
2. **Pass 2 — Depth:** For each Core Flow, lock its trigger, steps, expected result, and error state.
3. **Pass 3 — Adversarial:** Challenge every Core Flow with realistic edge cases. Each challenge must end in a new decision or confirmation of an existing one.
4. **Pass 4 — Audit:** Report contradictions, gaps/Open entries, entries without reasoning, and Deferred items that block progress.

Do not begin a pass until the previous pass is complete.

### 4. Audit Mode
For this existing project:
1. Read the code, README, notes, and existing ledger before questioning.
2. Prefill the Spine from existing evidence, marking entries **Locked (from code)** or **Inferred** where appropriate.
3. Present the prefilled ledger for owner confirmation.
4. Ask only about gaps, conflicts, and inferred entries needing confirmation.
5. Continue through Pass 3 and Pass 4.

Never make the owner re-answer what the project already establishes.

### 5. Ledger Entry Format
Each decision entry must use:
- **ID and title**
- **Status:** Open | Locked | Deferred
- **Decision:** One or two sentences
- **Why:** Reason
- **Source:** Owner answer | From code | Inferred
- **Date:** YYYY-MM-DD
- **Depends on:** Other entry IDs, if any

**Status rules**
- **Open:** Not decided; blocks completion of its area.
- **Locked:** Decided; may be changed only by reopening with a stated reason.
- **Deferred:** Consciously postponed, with a trigger for revisiting it.

Reopening a Locked entry requires a written reason in the entry. Preserve the previous decision as history.

### 6. Session Start Checklist
At the start of each session:
1. Read this ledger.
2. Report counts of Locked, Open, and Deferred entries, plus the current area and pass.
3. Propose the single next question that earns its place under the anti-repetition rule.

### 7. Definition of Complete
The ledger is complete only when:
- All eight areas have zero Open entries.
- Pass 3 has been run on every Core Flow.
- Pass 4 reports no contradictions.
- Every Deferred entry has a revisit trigger.

---

## Legacy Operating Notes


### 1. Audit before questioning
Review existing project files, public-facing copy, service listings, pricing, workflows, and relevant evidence before asking questions. Distinguish verified facts, user-reported facts, assumptions, proposals, and open questions. Avoid asking about things already answered or established.

### 2. Collaborative discovery
- Present questions as selectable multiple-choice options by default, with a custom-answer option. Use the question count and batching flexibly; do not impose a predetermined total or rigid batch size.
- Explain context and relevant trade-offs for each question; make a recommendation when it helps.
- The Visionaire makes final decisions. Assistant recommendations and defaults are not decisions unless explicitly accepted.
- Keep questions focused and avoid duplicates. Reopen decisions only if requested, new evidence emerges, or circumstances materially change.

### 3. Record decisions
For every question, preserve:
- ID
- Question and context
- Options/trade-offs (when relevant)
- Assistant recommendation (clearly labeled)
- User's answer
- Status (open, confirmed, provisional, deferred, or revisited)
- Notes/evidence and implications, when relevant

### 4. Checkpoints and continuity
Maintain checkpoint summaries at regular intervals (every 9 questions by default), and update this ledger so progress survives conversation interruptions. Keep a concise current-state summary and unresolved items.

### 5. Discovery is not implementation
This process assesses, decides, and documents. Do not alter website code, service operations, assets, pricing, policies, or deployment as a consequence of a decision unless the user explicitly authorizes implementation. Changes to this ledger itself are part of the reassessment record.

### 6. Evidence and reality check
Assess each public promise against current capability, delivery process, tools, time, skills, capacity, dependencies, risk, pricing, and client expectations. Don't assume a promise is deliverable just because it appears on the site. Don't assume it is impossible without evidence. Consider updated equipment, mobile capability, AI-assisted workflows, and available collaborators, while validating each concretely.

## Reassessment Scope

The scope will be refined collaboratively and may include:
- Identity, positioning, audience, and value proposition
- Website and public-facing messaging
- Service catalogue, packages, pricing, scope, and exclusions
- Delivery workflows, tools, capabilities, capacity, and quality assurance
- Client communication, onboarding, agreements, support, and aftercare
- Media, streaming, branding, design, web, video, and technical services
- Maurinex products and ecosystem relationships
- Financial viability, risk, operations, and priorities
- Website technical structure, SEO, privacy, contact flows, and maintenance

## Status Definitions
The governing protocol uses only **Open**, **Locked**, and **Deferred**. Earlier entries marked Confirmed have been migrated to Locked. Provisional and Revisited may appear only in historical notes, not as current decision statuses.

## Current State

- **Phase:** Pass 1 — Spine, Audit Mode in progress.
- **Question count:** 26 (Q001–Q026 locked).
- **Decisions recorded:** Q001 through Q026 (locked).
- **Checkpoint:** Q001–Q009 checkpoint retained; Q010–Q018 recorded below.
- **Implementation authorized:** No.
- **Current next item:** Continue Pass 1 in Spine order. Purpose is now covered by Q001 and Q022; Users is now covered at the basic Spine level by Q002, Q004 and Q023. Scope is covered at the basic level by Q007, Q020 and Q021. Core Flow 1 (client inquiry to project delivery) is confirmed by Q024; Core Flow 2 (product research, validation and lifecycle) is confirmed by Q025; Core Flow 3 (client support and issue resolution) is confirmed by Q026. Identify any remaining essential flows without duplicating these.
- **Implementation authorized:** No.
- **Reference website:** https://maurinex.netlify.app
- **Reference repository:** https://github.com/PhilippeTitan/Maurinex-Web

## Audit Mode — Spine Coverage Review

This is the current mapping of the locked Q&A decisions to the eight Spine areas. It prevents repetition but does not treat adjacent policy decisions as proof that an entire area is complete.

| Spine area | Existing coverage | Status |
|---|---|---|
| Purpose | Q001 and Q022 define the fundamental purpose and the unmet need/consequence; Q003, Q005 and Q006 add the company model, differentiation and client promise. | Covered at basic level |
| Users | Q002 identifies individuals, businesses and organizations equally; Q004 sets Haiti and the Haitian diaspora; Q023 confirms Maurinex serves specific-service needs, ongoing-partner needs, and clients who need help identifying a solution. | Covered at basic level |
| Scope | Q007 establishes that viable new capabilities may be developed; Q020 defines ethical/legal exclusions; Q021 locks the six intended service categories. Exact deliverables and operational boundaries remain for later depth work. | Covered at basic level |
| Core Flows | Q024 confirms the client inquiry-to-project-delivery lifecycle; Q025 confirms the owned-product lifecycle beginning with market research and validation; Q026 confirms client support and issue resolution. Other essential flows still need to be identified at the basic level. | Partial — Open gap |
| Data | No prior answer defines stored data, data sources, access or visibility. | Open |
| Constraints | Q004, Q007–Q009 and Q018 cover geography, capability growth, pricing, affordability and project viability. Time, technical constraints, connectivity, payment realities, devices and capacity still need evidence/decisions. | Partial — Open gap |
| Failure Modes | Q014 covers dissatisfaction; Q017 covers quality accountability; Q018 includes risk in project selection. Operational failure scenarios and user impact are not yet mapped. | Partial — Open gap |
| Done | Q012 defines revision boundaries and Q017 requires review before delivery. Service-specific completion criteria and measurable acceptance tests are not yet defined. | Partial — Open gap |

**Pass 1 is not complete.** The prior Q&A is useful and remains locked, but it was not originally structured around this Spine. Existing decisions are mapped first; questions address only genuine gaps or conflicts. The next pending decision, Q019, concerns capacity and belongs primarily to Constraints.

## Initial Audit Notes

These are preliminary observations from earlier source inspection and must be validated in the reassessment:
- The website lists Web Development, Video Editing, Brand & Identity, Streaming Setup, Tech Support, and Maurinex Media Management.
- Service packages, prices, and included deliverables need review for scope, clarity, sustainability, and actual delivery capacity.
- There may be inconsistencies among metadata, location references, domain references, and privacy/contact-flow descriptions; these should be verified rather than treated as confirmed defects.
- The site's technical architecture and mobile experience are part of the audit, but this is not yet a completed technical review.

## Question Ledger

Questions and answers will be added below in sequence, with checkpoints and status annotations as discovery proceeds.



### Q001 — Foundational identity
- **Question:** If Maurinex were stripped of its website, services, products, branding and social media presence, what is the one thing it would still fundamentally exist to do?
- **Context:** Establish the underlying purpose independently of the current activities and offerings.
- **Options presented:** (A) Solve technological and creative problems for individuals and businesses; (B) Transform ideas into functional solutions; (C) Build and manage digital, technological and media solutions; (D) Create an interconnected ecosystem; (E) Establish a Haitian-rooted company with international expansion potential; or custom.
- **Assistant recommendation:** Option B, as a broad value-oriented statement.
- **User answer:** To solve technological and creative problems for individuals and businesses.
- **Status:** Locked.
- **Implication:** Maurinex's fundamental purpose is problem-solving across technological and creative domains for both individuals and businesses. This does not yet define its target segments, specific services, or positioning.


### Q002 — Primary audience
- **Question:** Who is Maurinex primarily meant to serve?
- **Context:** Determine who is prioritized in service, pricing, marketing, and operational decisions.
- **Options presented:** (A) Individuals; (B) Small businesses and entrepreneurs; (C) Organizations; (D) All three equally; (E) Businesses and organizations primarily; or custom.
- **Assistant recommendation:** Option E, prioritizing businesses and organizations while retaining individuals as secondary clients.
- **User answer:** All three equally — individuals, businesses and organizations without a primary segment.
- **Status:** Locked.
- **Implication:** Maurinex intends to serve individuals, businesses, and organizations equally, without a designated primary audience at this stage. This is a positioning choice to evaluate against marketing clarity and operational capacity later.


### Q003 — Long-term company model
- **Question:** What kind of company do you want Maurinex to ultimately become?
- **Context:** Define the company's long-term nature, beyond its current service list.
- **Options presented:** (A) Service company; (B) Technology/product company; (C) Hybrid services-and-owned-products company; (D) Holding/ecosystem company; (E) Diversified large company; or custom.
- **Assistant recommendation:** Option C as the initial operating model, potentially evolving into broader structures later.
- **User answer:** A hybrid company — services fund and support the development of owned products.
- **Status:** Locked.
- **Implication:** Services and client work are a revenue engine supporting development and growth of Maurinex's own products. Owned products are a strategic component rather than a separate unrelated ambition.


### Q004 — Geographical market
- **Question:** Where should Maurinex's geographical market focus be?
- **Context:** Geography influences pricing, marketing, language, payments, customer acquisition, and delivery.
- **Options presented:** (A) Haiti first; (B) Haiti and Haitian diaspora simultaneously; (C) International from the start; (D) Caribbean first; (E) Flexible/opportunistic; or custom.
- **Assistant recommendation:** Option B, maintaining a local base while pursuing diaspora opportunities.
- **User answer:** Haiti and the Haitian diaspora — serve local clients and Haitians abroad simultaneously.
- **Status:** Locked.
- **Implication:** Market strategy will address both Haiti and the Haitian diaspora, not treat diaspora expansion as a later phase by default.


### Q005 — Differentiation
- **Question:** What should distinguish Maurinex from competitors?
- **Context:** Establish the decisive value that distinguishes Maurinex from freelancers, agencies, and providers.
- **Options presented:** (A) Accessibility; (B) Versatility; (C) Quality; (D) Innovation; (E) Trust and partnership; (F) A combination of all these qualities; or custom.
- **Assistant recommendation:** Option B supported by C and E: versatility as a structural advantage, supported by quality and reliability.
- **User answer:** A combination of all these qualities, without one defining advantage.
- **Status:** Locked.
- **Implication:** Maurinex's intended differentiation is multidimensional—accessibility, versatility, quality, innovation, trust, and partnership—rather than centered on a single defining attribute. Execution and consistency will be needed to make this credible.


### Q006 — Client promise
- **Question:** What should Maurinex promise its clients?
- **Context:** Define the actual promise clients can rely on, rather than a slogan.
- **Options presented:** (A) Tailored solutions; (B) Simplifying complex technology and creative problems; (C) Combining creativity, technology and practical execution; (D) Dependable service, clear communication and usable results; (E) Helping clients move from ideas to finished solutions; (F) Combination; or custom.
- **Assistant recommendation:** F, a combination grounded in deliverable work.
- **User answer:** We deliver solutions tailored to each client's needs.
- **Status:** Locked.
- **Implication:** Maurinex's client promise centers on needs-based customization. The work should be shaped around the client's specific problem rather than forcing clients into standardized solutions, while still maintaining viable scope and repeatable processes.


### Q007 — Requests outside current capabilities
- **Question:** How should Maurinex handle requests outside its current capabilities?
- **Context:** Establish a boundary and growth approach when clients request services or expertise not currently available.
- **Options presented:** (A) Decline; (B) Research, learn and develop capability when viable; (C) Partner with qualified freelancers; (D) Combine B and C, declining when neither viable; (E) Accept most requests and bridge gaps heavily with AI/tools; or custom.
- **Assistant recommendation:** D, growth with partnerships and clear viability boundaries.
- **User answer:** Research, learn and develop the capability when the project is viable, even if it isn't currently offered.
- **Status:** Locked.
- **Implication:** Maurinex is willing to expand capabilities through research and learning when a project justifies it. Viability is the gate; the company must assess learning time, project risk, delivery standards and feasibility before committing.


### Q008 — Pricing philosophy
- **Question:** How should Maurinex price its services?
- **Context:** Establish the pricing philosophy before auditing exact prices.
- **Options presented:** (A) Fixed pricing; (B) custom quotations; (C) hybrid packages and quotes; (D) flexible budget-based pricing; (E) value-based pricing; (F) a combination of standardized packages, flexible pricing and value-based pricing; or custom.
- **Assistant recommendation:** C, standardized packages for routine services and custom quotations for complex work.
- **User answer:** A combination of standardized packages, flexible pricing and value-based pricing.
- **Status:** Locked.
- **Implication:** Maurinex's pricing approach combines transparent packages, reasonable flexibility according to client circumstances, and consideration of the value/impact delivered. Later review must ensure flexibility does not undermine profitability or consistency and that value-based pricing is communicated fairly.


### Q009 — Clients whose budget is insufficient
- **Question:** How should Maurinex handle a client whose budget is insufficient?
- **Context:** Test the flexible pricing philosophy while protecting sustainability and quality.
- **Options presented:** (A) Reduce scope; (B) offer payment installments while keeping scope intact; (C) discount strategically; (D) recommend a cheaper alternative; (E) combine scope adjustments, installments and alternatives; (F) individual assessment; or custom.
- **Assistant recommendation:** E, find an attainable solution without absorbing losses.
- **User answer:** Offer payment installments while keeping the project scope intact.
- **Status:** Locked.
- **Implication:** Maurinex may use installment payments to help clients afford projects without reducing the agreed scope. Later operational review should define payment schedules, upfront deposits, milestones and protections against nonpayment and cash-flow risk.


## Checkpoint — Q001–Q009

All nine decisions confirmed. Maurinex aims to solve technological and creative problems for individuals, businesses and organizations equally, serving Haiti and the Haitian diaspora. It is intended as a hybrid services-and-products company: client work supports owned products. Its differentiation combines accessibility, versatility, quality, innovation, trust and partnership. Its client promise is tailored solutions. For viable requests beyond current capability, Maurinex is prepared to research and develop capability. Pricing combines standardized packages, flexibility and value-based considerations. When affordability is an issue, installment payments may preserve scope. These are strategic preferences; feasibility, safeguards and actual execution still require auditing. No implementation changes have been authorized.


### Q010 — Client experience
- **Question:** What should the client experience be like from first contact to project completion?
- **Context:** Define how Maurinex operates with clients, balancing flexibility, professionalism, collaboration and efficient processes.
- **Options presented:** (A) Informal and flexible; (B) structured and professional; (C) personal and collaborative; (D) structured but personal, with clear steps and transparent communication; (E) service-dependent; (F) a combination of these approaches; or custom.
- **Assistant recommendation:** D, combining clear processes with personal collaboration and avoiding unnecessary bureaucracy.
- **User answer:** A combination of these approaches.
- **Status:** Locked.
- **Implication:** Maurinex does not intend to impose one rigid client-experience model on every engagement. It will draw on informal flexibility, professional structure and personal collaboration, adapting the balance to the service, project complexity and client. The later operational review should define which stages are essential for every project and where flexibility is appropriate.


### Q011 — Client communication and transparency
- **Question:** How transparent should Maurinex be with clients during a project?
- **Context:** Establish expectations for progress updates, challenges, delays and decisions during delivery.
- **Options presented:** (A) Communicate when asked or when important; (B) updates at predefined milestones; (C) frequent communication throughout; (D) adapt frequency to the project while always informing clients about important progress, delays and decisions; (E) client-facing project dashboard; (F) combine approaches; or custom.
- **Assistant recommendation:** D, guaranteeing transparency while allowing communication frequency to vary.
- **User answer:** Adapt communication frequency to the project, while always keeping clients informed about important progress, delays and decisions.
- **Status:** Locked.
- **Implication:** Communication cadence is project-dependent, but transparency about material progress, delays and decisions is a consistent client commitment. Later workflow design should define what counts as a material update and establish a reliable way to deliver it.


### Q012 — Client feedback and revisions
- **Question:** How should Maurinex handle client feedback and requested revisions?
- **Context:** Set expectations for client influence over the final result and establish boundaries for revision work and scope changes.
- **Options presented:** (A) Unlimited revisions; (B) fixed revision count with extra revisions charged; (C) handle feedback individually without a standard policy; (D) reasonable revisions based on project scope, with additional work or major changes quoted separately; (E) feedback throughout development with formal approvals at key stages; (F) combine approaches; or custom.
- **Assistant recommendation:** A combination of D and E, protecting scope while involving clients at meaningful stages.
- **User answer:** Include reasonable revisions based on project scope, with additional work or major changes quoted separately.
- **Status:** Locked.
- **Implication:** Revision allowances should be proportionate to each project's agreed scope. Requests that constitute additional work or major changes fall outside the original scope and should receive a separate quotation. Later policy design should clarify what qualifies as a revision versus a scope change.


### Q013 — Post-delivery support and maintenance
- **Question:** What should happen when a project is completed?
- **Context:** Define Maurinex's responsibility after delivery and whether ongoing assistance is included or offered separately.
- **Options presented:** (A) Delivery ends the engagement; (B) short post-delivery support period; (C) optional paid maintenance/support plans; (D) limited included support plus optional ongoing paid maintenance; (E) long-term check-ins and assistance for every client; (F) aftercare varies by service and project; or custom.
- **Assistant recommendation:** D, qualified by F because different services require different aftercare.
- **User answer:** Combine B and C: include limited post-delivery support, with optional ongoing paid maintenance.
- **Status:** Locked.
- **Implication:** Projects should include a defined, limited post-delivery support period, with ongoing maintenance available as an optional paid service. Later policy design must specify support duration, coverage, exclusions, response expectations and which service types need maintenance.


### Q014 — Client complaints and dissatisfaction
- **Question:** How should Maurinex handle client complaints or dissatisfaction?
- **Context:** Establish a fair way to investigate complaints, determine responsibility and decide on corrective action.
- **Options presented:** (A) Resolve individually through direct discussion; (B) formal documented complaint process; (C) prioritize correction even at Maurinex's expense; (D) combine direct communication, fair investigation and corrective action based on responsibility and the original agreement; (E) refunds or partial refunds when dissatisfied; (F) case-by-case without predefined policy; or custom.
- **Assistant recommendation:** D, ensuring complaints are taken seriously while remedies remain grounded in responsibility and the agreement.
- **User answer:** Combine direct communication, fair investigation and appropriate corrective action based on responsibility and the original agreement.
- **Status:** Locked.
- **Implication:** Maurinex should listen and investigate before deciding how to resolve dissatisfaction. Remedies should reflect the facts, who is responsible and what was originally agreed, rather than automatically granting or refusing refunds or extra work. A later policy should define escalation, documentation and possible remedies.


### Q015 — Client relationships and retention
- **Question:** How should Maurinex build and maintain client relationships?
- **Context:** Determine whether client engagements are treated as isolated transactions or opportunities for longer-term relationships.
- **Options presented:** (A) Deliver well and let clients return; (B) periodic follow-ups and check-ins; (C) build long-term partnerships around evolving needs; (D) combine excellent delivery, appropriate follow-ups and mutually beneficial long-term partnerships; (E) prioritize recurring revenue through subscriptions, retainers and ongoing agreements; (F) adapt by client and service; or custom.
- **Assistant recommendation:** D, letting long-term relationships grow from trust and demonstrated value rather than sales pressure.
- **User answer:** Combine excellent project delivery, appropriate follow-ups and long-term partnerships where mutually beneficial.
- **Status:** Locked.
- **Implication:** Maurinex wants strong project delivery to be the foundation of client retention, with appropriate follow-ups and longer partnerships when they benefit both sides. This does not imply forcing recurring contracts or unnecessary contact. Later workflows should define useful follow-up moments and relationship ownership.


### Q016 — Partnerships and external collaborators
- **Question:** How should Maurinex approach partnerships and external collaborators?
- **Context:** Consider freelancers, agencies, specialists, suppliers and other companies that could help Maurinex deliver projects or expand capabilities.
- **Options presented:** (A) Build all capabilities internally; (B) use freelancers/specialists only to fill capability gaps; (C) build a trusted recurring collaborator network; (D) combine internal development with trusted external collaborators and strategic partnerships when beneficial; (E) prioritize strategic business partnerships; (F) assess opportunities individually; or custom.
- **Assistant recommendation:** D, allowing Maurinex to grow internally without becoming dependent on external providers.
- **User answer:** Combine internal development with trusted external collaborators and strategic partnerships when beneficial.
- **Status:** Locked.
- **Implication:** Maurinex intends to develop and retain internal capabilities while using trusted external collaborators and strategic partnerships when they add value. Later operating policies should clarify partner selection, quality control, client communication, confidentiality, accountability and ownership of deliverables.


### Q017 — Project quality and accountability
- **Question:** Who should own responsibility for the quality of a delivered project?
- **Context:** Establish accountability when work involves Maurinex staff, AI tools, freelancers, contractors or external partners.
- **Options presented:** (A) Direct contributors own quality; (B) project lead reviews and approves; (C) shared contributor responsibility; (D) Maurinex retains final accountability, contributors own assigned work, and a review process precedes delivery; (E) responsibility depends on the agreement and who performed each part; (F) combine approaches; or custom.
- **Assistant recommendation:** D, because the client engages Maurinex and Maurinex should own final quality control even when others contribute.
- **User answer:** Maurinex retains final accountability, with contributors responsible for their assigned work and a review process before delivery.
- **Status:** Locked.
- **Implication:** Maurinex remains accountable to the client for the delivered result. Individual contributors remain responsible for their assigned tasks, while a defined review process must catch issues before delivery. Later workflow design should specify review criteria, approvers, evidence of testing and how defects are corrected.


### Q018 — Project acceptance criteria
- **Question:** How should Maurinex decide which projects to accept?
- **Context:** A project may be technically possible but still be unsuitable because of profitability, risk, workload or strategic fit.
- **Options presented:** (A) Accept when technically deliverable; (B) prioritize profitability; (C) prioritize mission and long-term direction; (D) evaluate technical feasibility, profitability, client needs, workload, risk and strategic value together; (E) assess each opportunity individually while remaining broadly open; (F) combine approaches; or custom.
- **Assistant recommendation:** D, because neither technical possibility nor revenue alone is enough to establish that a project is viable.
- **User answer:** Evaluate technical feasibility, profitability, client needs, workload, risk and strategic value together.
- **Status:** Locked.
- **Implication:** Project acceptance should be based on a balanced assessment of delivery capability, commercial viability, client value, available capacity, exposure to risk and strategic alignment. Later workflow design should turn these factors into a practical project qualification process without making it unnecessarily bureaucratic.


### Q019 — Capacity constraints and project acceptance
- **Spine area:** Constraints.
- **Question:** What should happen when Maurinex lacks the capacity to take on a project?
- **Context:** Maurinex may have the skills to deliver but lack available time, personnel or operational capacity because of existing commitments.
- **Options presented:** (A) Decline rather than risk overcommitting; (B) accept and extend the timeline; (C) bring in trusted collaborators; (D) assess and choose between rescheduling, collaboration or declining; (E) accept only if the project's strategic or financial value justifies rearranging priorities; or custom.
- **Assistant recommendation:** D, because it preserves opportunities without compromising existing commitments or delivery quality.
- **User answer:** Evaluate the situation and choose the appropriate combination of rescheduling, collaboration or declining.
- **Status:** Locked.
- **Decision:** When Maurinex lacks capacity, assess the situation and select the appropriate response: reschedule, engage trusted collaborators, or decline the project.
- **Why:** This protects existing commitments and delivery quality without unnecessarily rejecting viable opportunities.
- **Source:** Owner answer.
- **Date:** 2026-11-30.
- **Depends on:** Q016, Q017, Q018.


### Q020 — Explicit service boundaries
- **Spine area:** Scope.
- **Question:** Which types of work should Maurinex explicitly refuse or exclude, even when a client is willing to pay?
- **Context:** The existing service catalogue and Q007's willingness to develop new capabilities establish breadth, but do not define ethical, legal, operational or strategic exclusions. This decision prevents “tailored solutions” from being interpreted as “we accept anything.”
- **Options presented:** (A) Exclude only illegal or clearly harmful work; (B) exclude illegal/harmful work and work that conflicts with Maurinex's values; (C) also exclude work Maurinex cannot responsibly deliver to its quality standard, even if technically legal; (D) define exclusions case by case through project evaluation; or custom.
- **Assistant recommendation:** C, with case-by-case evaluation for edge cases. Legal permissibility alone is not enough if Maurinex cannot responsibly deliver the work.
- **User answer:** Exclude illegal or harmful work, plus work that conflicts with Maurinex's values.
- **Status:** Locked.
- **Decision:** Maurinex excludes illegal or harmful work and work that conflicts with its values.
- **Why:** The company needs clear ethical and legal boundaries; willingness to develop new capabilities does not mean accepting every request.
- **Source:** Owner answer.
- **Date:** 2026-11-30.
- **Depends on:** Q001, Q006, Q007, Q017, Q018.


### Q021 — Confirm the existing service catalogue
- **Spine area:** Scope.
- **Question:** The current website audit identifies six service categories: Web Development, Video Editing, Brand & Identity, Streaming Setup, Tech Support, and Maurinex Media Management. Should these be treated as Maurinex's intended service scope?
- **Context:** Audit Mode requires existing project information to be prefilled as inferred rather than asking the owner to recreate it. The website's public catalogue is evidence of what is presented, but it does not by itself prove that every category remains an intended, active offering.
- **Options presented:** (A) Yes, all six represent the intended service scope; (B) they are public-facing categories, but not a definitive statement of current service scope; (C) some should be added, removed or renamed; specify the changes; or something else.
- **Assistant recommendation:** A only if all six remain services Maurinex intends to offer, subject to later capability and delivery audit. Otherwise choose B or C; website presence alone is not proof of operational readiness.
- **User answer:** Yes. All six represent Maurinex's intended service scope.
- **Status:** Locked.
- **Decision:** Maurinex's intended service scope includes Web Development, Video Editing, Brand & Identity, Streaming Setup, Tech Support, and Maurinex Media Management.
- **Why:** The owner confirms that all six existing public-facing service categories represent intended Maurinex services. Operational readiness and exact deliverables remain subject to the later capability and delivery audit.
- **Source:** Owner answer (confirming the existing website catalogue).
- **Date:** 2026-11-30.
- **Depends on:** Q001, Q006, Q007, Q018, Q020.


### Q022 — The need Maurinex exists to address
- **Spine area:** Purpose.
- **Question:** Q001 already locks Maurinex's purpose as solving technological and creative problems for individuals and businesses. What is the main consequence or unmet need if Maurinex did not exist?
- **Context:** This is not a repetition of Q001. Q001 defines what Maurinex does; this decision identifies why its existence matters and what gap it fills. Existing repository evidence confirms the public website and service catalogue, but does not clearly state this counterfactual.
- **Options presented:** (A) Individuals and organizations would have fewer accessible, tailored options for solving technology and creative problems; (B) clients would lose a dependable partner that can bring multiple technological and creative services together; (C) Haiti and its diaspora would lose a locally rooted company building solutions and developing products for their needs; (D) a combination of these; or something else.
- **Assistant recommendation:** D, if all three accurately describe the gap Maurinex intends to address. This reflects the locked audience, geography, hybrid model and tailored-solution promise without reducing the company to one service.
- **User answer:** A combination of all three.
- **Status:** Locked.
- **Decision:** Without Maurinex, individuals and organizations would have fewer accessible, tailored options for solving technological and creative problems; clients would lose a dependable partner bringing multiple such services together; and Haiti and its diaspora would lose a locally rooted company developing solutions and products for their needs.
- **Why:** This expresses the unmet need behind Maurinex's existence across accessibility, integrated partnership and a locally rooted company serving Haiti and its diaspora.
- **Source:** Owner answer.
- **Date:** 2026-11-30.
- **Depends on:** Q001, Q002, Q003, Q004, Q006.



### Q023 — User situations and needs
- **Spine area:** Users.
- **Question:** In what situations should Maurinex be designed to help its users?
- **Context:** Q002 establishes that individuals, businesses and organizations are equally important audiences; Q004 establishes Haiti and the Haitian diaspora as the target market. This decision clarifies the kinds of needs that bring those users to Maurinex.
- **Options presented:** (A) People who need a specific technological or creative service; (B) people who need an ongoing technology and creative partner for multiple needs; (C) people who have a problem but do not necessarily know which service or solution they need; (D) all three, depending on the client and situation; or something else.
- **Assistant recommendation:** D, because it supports the tailored-solution promise without requiring clients to know Maurinex's service catalogue before approaching the company.
- **User answer:** All three, depending on the client and situation.
- **Status:** Locked.
- **Decision:** Maurinex serves people seeking a specific technological or creative service, people seeking an ongoing partner for multiple needs, and people who know they have a problem but need help identifying the right solution. Which situation applies depends on the client and circumstances.
- **Why:** Maurinex should be approachable both to clients who know exactly what they need and to those who need guidance, while remaining open to longer-term partnerships.
- **Source:** Owner answer.
- **Date:** 2026-11-30.
- **Depends on:** Q002, Q004, Q006, Q015, Q021.


### Q024 — Core Flow 1: Client inquiry to project delivery
- **Spine area:** Core Flows.
- **Question:** Should the inferred journey from a client's first inquiry through project delivery be recognized as one of Maurinex's essential Core Flows?
- **Context:** Existing decisions establish Maurinex's tailored-solution promise, project qualification criteria, client communication principles, scope/revision boundaries, quality accountability and post-delivery support. The audit therefore proposed an end-to-end flow rather than asking the owner to recreate those policies.
- **Proposed flow:** Client discovers Maurinex or a relevant service; explains a need or problem; Maurinex assesses the need, feasibility and viability; both sides agree on scope, price and timeline; Maurinex executes and reviews the work; client receives the deliverable with applicable post-delivery support.
- **Options presented:** (A) Yes, this is an essential end-to-end flow; (B) yes, but begin earlier with marketing and client discovery; (C) partially, with significant changes; (D) no; or something else.
- **Assistant recommendation:** A, as the basic client-to-delivery lifecycle, with marketing/discovery potentially represented as a separate flow if it proves independently essential.
- **User answer:** Yes. This is an essential end-to-end flow.
- **Status:** Locked.
- **Decision:** Maurinex recognizes the client inquiry-to-project-delivery journey as an essential Core Flow, from the client's initial inquiry and needs assessment through agreement, execution, review, delivery and applicable aftercare.
- **Why:** This flow translates the existing client promise and delivery policies into a fundamental end-to-end company operation.
- **Source:** Owner answer confirming the proposed flow.
- **Date:** 2026-11-30.
- **Depends on:** Q006, Q010, Q011, Q012, Q013, Q017, Q018, Q021, Q023.


### Q025 — Core Flow 2: Product research, validation and lifecycle
- **Spine area:** Core Flows.
- **Question:** Should product development be recognized as another essential Maurinex Core Flow?
- **Context:** Q003 establishes a hybrid company model in which services fund and support owned products. A complete product flow should account for validating needs and viability before committing development resources.
- **Options presented:** (A) Product development, launch, maintenance and improvement; (B) include market research and validation before development; (C) product development is secondary to the service business; or something else.
- **Assistant recommendation:** B, because validating real needs, demand and viability reduces the risk of investing in products without a sound basis.
- **User answer:** B — include market research and validation before development.
- **Status:** Locked.
- **Decision:** Maurinex recognizes an owned-product lifecycle as an essential Core Flow, beginning with market research and validation before development, and continuing through launch, maintenance and improvement.
- **Why:** Maurinex's hybrid model depends on developing owned products responsibly; validating needs and viability helps direct limited resources toward products with a justified purpose.
- **Source:** Owner answer selecting option B.
- **Date:** 2026-11-30.
- **Depends on:** Q003, Q007, Q016, Q018, Q021.


### Q026 — Core Flow 3: Client support and issue resolution
- **Spine area:** Core Flows.
- **Question:** Should Maurinex have a distinct flow for handling client assistance after delivery, reported problems and ongoing support?
- **Context:** Q013 establishes limited post-delivery support and optional paid maintenance; Q014 establishes direct communication, fair investigation and corrective action for complaints. This question determines whether these responsibilities form a distinct end-to-end operational flow.
- **Options presented:** (A) Support requests, troubleshooting, resolution and follow-up; (B) complaints, investigations, corrective action and escalation; (C) combine both into one complete client support and issue-resolution flow; (D) no, these are already part of project delivery; or something else.
- **Assistant recommendation:** C, because support and complaints are related parts of Maurinex's responsibility to clients, even though their detailed handling steps may differ.
- **User answer:** C — combine both into one complete client support and issue-resolution flow.
- **Status:** Locked.
- **Decision:** Maurinex recognizes client support and issue resolution as an essential Core Flow combining support requests, troubleshooting, complaints, fair investigation, corrective action, escalation where appropriate and follow-up.
- **Why:** A distinct flow makes post-delivery responsibility and client issue handling visible as an ongoing company function rather than treating all client needs as finished at project delivery.
- **Source:** Owner answer selecting option C.
- **Date:** 2026-11-30.
- **Depends on:** Q011, Q013, Q014, Q015, Q017.



### Q027 — Business development and client acquisition
- **Spine area:** Core Flows.
- **Question:** Should attracting new clients and developing business opportunities be a separate essential Maurinex flow?
- **Context:** Q024 covers the operational journey after a client makes an inquiry. This decision determines whether Maurinex's own work to create those opportunities—through marketing, acquisition, partnerships and business development—is a separate essential company flow.
- **Options presented:** (A) Marketing, lead generation, inquiries and client acquisition; (B) include partnerships, referrals and strategic business opportunities; (C) combine marketing, client acquisition, partnerships and business development; (D) these activities are part of the client inquiry flow; or something else.
- **Assistant recommendation:** C, because client acquisition begins before a client inquiry exists, and partnerships/referrals are additional ways to create opportunities.
- **User answer:** C — combine marketing, client acquisition, partnerships and business development.
- **Status:** Locked.
- **Decision:** Maurinex recognizes business development and client acquisition as an essential Core Flow combining marketing, lead generation, client acquisition, partnerships, referrals and strategic business opportunities.
- **Why:** This makes the work of creating sustainable opportunities for the company distinct from the client inquiry-to-delivery process that begins after a prospective client approaches Maurinex.
- **Source:** Owner answer selecting option C.
- **Date:** 2026-11-30.
- **Depends on:** Q002, Q003, Q004, Q005, Q015, Q016, Q018, Q024.



### Q028 — Data categories Maurinex must manage
- **Spine area:** Data.
- **Question:** What categories of information should Maurinex's systems be designed to store or manage?
- **Context:** The Data area begins by establishing the broad information scope. Data sources, access, visibility, retention and safeguards remain separate decisions.
- **Options presented:** (A) Client information and project records; (B) client, project, financial and transaction records; (C) all business operations, including clients, projects, finances, collaborators, products and internal records; (D) all of the above plus marketing, analytics and business-development data; or something else.
- **Assistant recommendation:** D, because Maurinex's hybrid service-and-product model needs visibility across both delivery and business operations, while specific data handling rules should be decided separately.
- **User answer:** D — all of the above, plus marketing, analytics and business-development data.
- **Status:** Locked.
- **Decision:** Maurinex's information-management scope includes client, project, financial, transaction, collaborator, product, internal operational, marketing, analytics and business-development data.
- **Why:** Maurinex needs an integrated operational picture across its services, owned products and business-development activities. This decision defines categories only; it does not authorize collecting every possible data point or determine storage, access, retention or privacy rules.
- **Source:** Owner answer selecting option D.
- **Date:** 2026-11-30.
- **Depends on:** Q002, Q003, Q016, Q021, Q024, Q025, Q027.



### Q029 — Data sources and information inputs
- **Spine area:** Data.
- **Question:** Where should Maurinex's information come from?
- **Context:** Q028 establishes the broad categories of information Maurinex must manage. This decision identifies the legitimate input channels, without yet defining permissions, validation, storage or privacy.
- **Options presented:** (A) Primarily manual entry by authorized staff; (B) staff entry and direct client/user submissions; (C) a combination of manual input, client submissions, system-generated records and authorized external integrations; (D) mostly automated input; or something else.
- **Assistant recommendation:** C, to support automation while retaining manual and user-submitted channels and controlled integrations.
- **User answer:** C.
- **Status:** Locked.
- **Decision:** Maurinex may obtain information through a combination of manual entry, client or user submissions, system-generated records and authorized external integrations.
- **Why:** Multiple legitimate input channels support the company's broad operational needs and allow appropriate automation without depending entirely on it. The word "authorized" makes clear that external integrations must be approved; detailed consent, validation and access rules remain to be defined.
- **Source:** Owner answer selecting option C.
- **Date:** 2026-11-30.
- **Depends on:** Q028.



### Q030 — Data access and visibility
- **Spine area:** Data.
- **Question:** Who should be able to see Maurinex's information?
- **Context:** Q028 defines the categories of information Maurinex manages, and Q029 defines legitimate input channels. This decision establishes the basic access model; detailed permissions and safeguards can be specified later.
- **Options presented:** (A) Only the company owner; (B) owner and authorized internal staff; (C) role-based access, where each person sees only information needed for their responsibilities and clients see their own relevant records; (D) broad internal access with restrictions only for highly sensitive information; or something else.
- **Assistant recommendation:** C, because it supports delegated work while protecting client confidentiality and internal business information.
- **User answer:** C.
- **Status:** Locked.
- **Decision:** Maurinex will use role-based access. Each person may access only the information needed for their responsibilities, while clients may access their own relevant records.
- **Why:** This balances operational collaboration with confidentiality and limits unnecessary exposure of client and company information.
- **Source:** Owner answer selecting option C.
- **Date:** 2026-11-30.
- **Depends on:** Q016, Q017, Q028, Q029.



### Q031 — Data protection and retention
- **Spine area:** Data.
- **Question:** How should Maurinex handle information that it stores, especially confidential client and business records?
- **Context:** Q028–Q030 establish the information categories, input channels and role-based access model. This decision establishes the baseline approach to protecting and retaining information; exact periods and technical controls remain to be specified later.
- **Options presented:** (A) Keep records indefinitely unless deletion is requested; (B) keep records only while actively needed; (C) use defined retention periods, security controls, backups and appropriate deletion procedures based on data type and legal/business needs; (D) let each department or project decide; or something else.
- **Assistant recommendation:** C, because different data types have different operational and legal needs and should be governed consistently.
- **User answer:** C.
- **Status:** Locked.
- **Decision:** Maurinex will use defined retention periods, security controls, backups and appropriate deletion procedures according to the data type and applicable legal and business needs.
- **Why:** This creates a responsible baseline for protecting confidential information, preserving necessary records and avoiding indefinite retention without justification. Specific retention schedules, security standards and deletion workflows remain to be defined.
- **Source:** Owner answer selecting option C.
- **Date:** 2026-11-30.
- **Depends on:** Q028, Q029, Q030.



### Q032 — Financial resources and funding model
- **Spine area:** Constraints.
- **Question:** What financial model should guide Maurinex when planning projects, operations and product development?
- **Context:** Q003 establishes a hybrid company model in which services fund and support owned products. This decision clarifies the broad funding sources Maurinex may responsibly use; specific budgets, spending limits and approval rules remain open.
- **Options presented:** (A) Operate strictly within currently available cash; (B) use available funds and reinvest revenue as it comes in; (C) combine current cash, reinvested revenue, planned budgets and carefully evaluated external funding or partnerships; (D) pursue external investment or financing aggressively; or something else.
- **Assistant recommendation:** C, to support measured growth while tying spending to financial reality and avoiding dependence on unconfirmed financing.
- **User answer:** C.
- **Status:** Locked.
- **Decision:** Maurinex's financial approach may combine currently available funds, reinvested revenue, planned budgets and carefully evaluated external funding or partnerships.
- **Why:** This gives Maurinex multiple responsible ways to finance operations and growth while requiring external financing and partnerships to be evaluated rather than assumed. Specific budgets, cash-flow thresholds and spending approvals remain to be determined.
- **Source:** Owner answer selecting option C.
- **Date:** 2026-11-30.
- **Depends on:** Q003, Q007, Q018, Q025.



### Q033 — Technology and infrastructure constraints
- **Spine area:** Constraints.
- **Question:** How should Maurinex approach technology and infrastructure decisions, considering its operating environment in Haiti and its diaspora market?
- **Context:** Maurinex serves Haiti and the diaspora (Q004), and its solutions must be tailored to client needs (Q006). This decision establishes the criteria for choosing technology; individual architecture and platform choices remain project-specific.
- **Options presented:** (A) Prioritize modern technology and the most advanced available tools; (B) prioritize affordable, widely accessible and reliable technology; (C) balance innovation, affordability, reliability, scalability and compatibility with real-world conditions; (D) choose whatever is most convenient per project without a shared standard; or something else.
- **Assistant recommendation:** C, because a technically advanced solution is not automatically suitable if it is unaffordable, unreliable or difficult to use in the target environment.
- **User answer:** C.
- **Status:** Locked.
- **Decision:** Maurinex will balance innovation, affordability, reliability, scalability and compatibility with real-world operating conditions when making technology and infrastructure decisions.
- **Why:** This ensures technology choices serve actual client and business needs across Haiti and the diaspora rather than prioritizing novelty at the expense of usability or sustainability.
- **Source:** Owner answer selecting option C.
- **Date:** 2026-11-30.
- **Depends on:** Q004, Q006, Q007, Q018, Q021.



### Q034 — Time and workload constraints
- **Spine area:** Constraints.
- **Question:** How should Maurinex manage deadlines and workload when multiple projects compete for limited time and resources?
- **Context:** Q019 establishes that capacity constraints should be handled through an appropriate combination of rescheduling, collaboration or declining work. This decision sets the broader principle for balancing time, quality, capacity and project priority.
- **Options presented:** (A) Prioritize strict deadlines even if workload increases; (B) prioritize quality over speed and adjust timelines when necessary; (C) balance deadlines, quality, capacity and project priority, communicate early and renegotiate when necessary; (D) accept as many projects as possible and manage workload as situations arise; or something else.
- **Assistant recommendation:** C, because it protects commitments without assuming unlimited capacity.
- **User answer:** C.
- **Status:** Locked.
- **Decision:** Maurinex will balance deadlines, quality, available capacity and project priority; communicate early about risks and renegotiate timelines or commitments when necessary.
- **Why:** This protects delivery quality and client trust while acknowledging finite time and resources. It also aligns with the existing capacity decision in Q019.
- **Source:** Owner answer selecting option C.
- **Date:** 2026-11-30.
- **Depends on:** Q011, Q017, Q019, Q018.



### Q035 — Connectivity and payment realities
- **Spine area:** Constraints.
- **Question:** Considering Maurinex's Haitian market, how should its services and products handle unreliable connectivity and payment limitations?
- **Context:** Q004 establishes Haiti and the Haitian diaspora as Maurinex's target market. This decision sets a practical design principle for connectivity and payment constraints without prescribing a single payment provider or offline architecture.
- **Options presented:** (A) Require reliable internet and online payment wherever possible; (B) support alternative payment methods while keeping services primarily online; (C) design for practical flexibility through alternative payment methods, low-bandwidth experiences, offline-friendly processes where feasible and clear fallback procedures; (D) build primarily for offline use and manual payment handling; or something else.
- **Assistant recommendation:** C, because Maurinex should account for varied real-world connectivity and payment conditions without assuming every workflow can be fully offline.
- **User answer:** C.
- **Status:** Locked.
- **Decision:** Maurinex will aim for practical flexibility in connectivity and payments, including alternative payment methods, low-bandwidth experiences, offline-friendly processes where feasible and clear fallback procedures.
- **Why:** This makes Maurinex's services and products more usable in its target markets while recognizing that offline capability and payment alternatives must be evaluated for each specific workflow.
- **Source:** Owner answer selecting option C.
- **Date:** 2026-11-30.
- **Depends on:** Q004, Q006, Q018, Q021, Q025, Q033.



### Q036 — Project delivery failure and corrective response
- **Spine area:** Failure Modes.
- **Question:** What should Maurinex do when it cannot deliver a project as originally agreed because of technical problems, unexpected obstacles or internal mistakes?
- **Context:** Q011 establishes transparent communication about important progress, delays and decisions; Q014 establishes fair investigation and corrective action; Q017 establishes Maurinex's final accountability; and Q019/Q034 address capacity and timeline changes. This decision combines those principles into a response to delivery failure.
- **Options presented:** (A) Inform the client and renegotiate the deadline; (B) investigate, fix and deliver as soon as possible; (C) communicate promptly, investigate responsibility, present a corrective plan and agree on a fair resolution with the client; (D) use external collaborators or replacement solutions whenever necessary; or something else.
- **Assistant recommendation:** C, because it combines accountability, transparency and corrective action without assuming every failure has the same cause or remedy.
- **User answer:** C.
- **Status:** Locked.
- **Decision:** When Maurinex cannot deliver as agreed, it will communicate promptly, investigate the cause and responsibility, present a corrective plan and agree on a fair resolution with the client.
- **Why:** This creates a consistent response that protects client trust, preserves accountability and allows the remedy to reflect the actual cause and impact of the failure.
- **Source:** Owner answer selecting option C.
- **Date:** 2026-11-30.
- **Depends on:** Q011, Q014, Q017, Q019, Q034.


## Q037 — Data loss, security incidents and privacy breaches
- **Spine area:** Failure Modes
- **Question:** How should Maurinex respond to data loss, unauthorized access or exposure of confidential information?
- **Context:** Q028–Q031 establish the data scope, sources, access controls, and protection/retention expectations. This decision defines incident response.
- **Options presented:** A. Restore backups and fix the technical problem. B. Investigate, secure systems and inform affected parties when necessary. C. Formal incident process: contain, investigate, recover, notify affected parties as legally or practically required, and prevent recurrence. D. Handle informally based on severity. E. Something else.
- **Assistant recommendation:** C, because it addresses technical recovery and responsibility toward affected clients.
- **User answer:** C.
- **Status:** Locked.
- **Decision:** Maurinex will follow a formal incident-response process: contain the incident, investigate it, recover affected systems or data, notify affected parties when legally or practically required, and take steps to prevent recurrence.
- **Why:** Data incidents can affect clients, confidential information, finances and trust; restoring systems alone is insufficient.
- **Source:** Owner answer.
- **Date:** 2026-11-30.
- **Depends on:** Q028, Q029, Q030, Q031.


## Q038 — Service or system outages
- **Spine area:** Failure Modes
- **Question:** What should happen when a Maurinex service or system becomes unavailable?
- **Context:** Q011, Q017, Q031, Q033–Q035 establish communication, accountability, data protection, infrastructure and real-world continuity expectations.
- **Options presented:** A. Restore as quickly as possible. B. Inform affected users and provide estimated recovery time. C. Follow an outage process: assess impact, communicate appropriately, restore or provide a workaround, and review the cause afterward. D. Handle case by case without a standard process. E. Something else.
- **Assistant recommendation:** C, because recovery, communication, continuity and learning all matter.
- **User answer:** C.
- **Status:** Locked.
- **Decision:** Maurinex will follow a standard outage process: assess impact, communicate appropriately with affected users, restore service or provide a workable alternative, and review the cause afterward.
- **Why:** Rapid restoration alone does not address user impact, communication, continuity or prevention of repeat incidents.
- **Source:** Owner answer.
- **Date:** 2026-11-30.
- **Depends on:** Q011, Q017, Q031, Q033, Q034, Q035.


## Q039 — Financial failure or unexpected costs
- **Spine area:** Failure Modes
- **Question:** What should Maurinex do if a project or product becomes financially unsustainable, or unexpected costs threaten its completion?
- **Context:** Q008–Q009 establish pricing flexibility and installments while preserving scope; Q018 establishes viability assessment; Q032 establishes financial-resource principles.
- **Options presented:** A. Absorb extra costs whenever possible. B. Renegotiate the budget. C. Assess financial impact, identify cause, communicate transparently and agree on a viable adjustment before proceeding. D. Pause or terminate if no longer viable. E. Something else.
- **Assistant recommendation:** C, to protect financial discipline without abandoning commitments or hiding problems from clients.
- **User answer:** C.
- **Status:** Locked.
- **Decision:** When unexpected costs threaten a project's or product's financial viability, Maurinex will assess the impact, identify the cause, communicate transparently, and agree on a viable adjustment before proceeding.
- **Why:** This balances financial responsibility, transparency and delivery commitments rather than automatically absorbing costs or continuing without a sustainable plan.
- **Source:** Owner answer.
- **Date:** 2026-11-30.
- **Depends on:** Q008, Q009, Q018, Q032.


## Q040 — Loss of a key collaborator
- **Spine area:** Failure Modes
- **Question:** What should Maurinex do if a key employee, contractor or partner becomes unavailable during an important project?
- **Context:** Q016 establishes internal development and trusted external collaborators; Q017 establishes Maurinex's final accountability; Q019 and Q034 establish capacity and deadline management.
- **Options presented:** A. Find a replacement immediately. B. Redistribute internally and adjust deadlines. C. Assess impact, secure project knowledge and assets, then choose internal reassignment, a qualified replacement, schedule adjustment or renegotiation. D. Pause until the original person returns. E. Something else.
- **Assistant recommendation:** C, to protect continuity and quality without assuming every collaborator can be replaced immediately.
- **User answer:** C.
- **Status:** Locked.
- **Decision:** If a key collaborator becomes unavailable, Maurinex will assess the impact, secure relevant project knowledge and assets, and choose an appropriate response: internal reassignment, a qualified replacement, schedule adjustment or renegotiation.
- **Why:** This protects project continuity, preserves essential knowledge and assets, and keeps Maurinex accountable for delivery while adapting to the actual situation.
- **Source:** Owner answer.
- **Date:** 2026-11-30.
- **Depends on:** Q016, Q017, Q019, Q034.


## Q041 — Client non-response or unmet obligations
- **Spine area:** Failure Modes
- **Question:** What should Maurinex do if a client stops communicating, providing required materials or making agreed payments during a project?
- **Context:** Q009 establishes installments while preserving scope; Q011 communication expectations; Q018 project viability; Q034 deadline and workload management.
- **Options presented:** A. Continue working and try to reach the client later. B. Pause immediately until response. C. Send reminders, document outstanding obligations, pause affected work when necessary, and agree on resumption or closure. D. Terminate after a fixed period of silence. E. Something else.
- **Assistant recommendation:** C, to protect Maurinex from indefinite unpaid work while giving clients a fair opportunity to resolve the issue.
- **User answer:** C.
- **Status:** Locked.
- **Decision:** When a client stops responding or meeting required obligations, Maurinex will follow a defined process: send reminders, document outstanding obligations, pause affected work when necessary, and agree on resumption or closure.
- **Why:** This balances fair client treatment with protection of Maurinex's time, workload, payment expectations and delivery commitments.
- **Source:** Owner answer.
- **Date:** 2026-11-30.
- **Depends on:** Q009, Q011, Q018, Q034.


## Q042 — Reputational damage
- **Spine area:** Failure Modes
- **Question:** How should Maurinex respond to public criticism, negative reviews or accusations that could damage its reputation?
- **Context:** Q014 establishes fair investigation and corrective action for complaints; Q017 establishes final accountability; Q020 establishes values-based boundaries.
- **Options presented:** A. Respond publicly and defend Maurinex immediately. B. Investigate privately and avoid public engagement. C. Verify facts, assess responsibility, respond professionally through the appropriate channel, correct legitimate failures and protect confidential information. D. Let the situation settle unless serious. E. Something else.
- **Assistant recommendation:** C, because reputation should be protected through truth, accountability and professionalism, not reflexive defensiveness.
- **User answer:** C.
- **Status:** Locked.
- **Decision:** Maurinex will verify the facts, assess responsibility, respond professionally through the appropriate channel, correct legitimate failures and protect confidential information when facing reputational criticism or accusations.
- **Why:** This balances transparency and accountability with fairness, professionalism and confidentiality.
- **Source:** Owner answer.
- **Date:** 2026-11-30.
- **Depends on:** Q014, Q017, Q020.


## Q043 — Legal or regulatory changes
- **Spine area:** Failure Modes
- **Question:** What should Maurinex do when a law, regulation or platform policy changes and affects its services, products or operations?
- **Context:** Q020 establishes exclusions for illegal or harmful work and work conflicting with Maurinex's values; Q018 establishes project viability and risk assessment.
- **Options presented:** A. Continue until formally required to change. B. Review the change and update affected operations when necessary. C. Monitor relevant changes, assess impact, seek qualified advice when needed, and adapt or suspend affected activities to remain compliant. D. Stop all potentially affected activities until fully clear. E. Something else.
- **Assistant recommendation:** C, to make compliance proactive while distinguishing manageable changes from activities that must be paused.
- **User answer:** C.
- **Status:** Locked.
- **Decision:** Maurinex will monitor relevant legal, regulatory and platform-policy changes, assess their impact, seek qualified advice when needed, and adapt or suspend affected activities to remain compliant.
- **Why:** Proactive monitoring and proportionate action reduce legal and operational risk without unnecessarily stopping unaffected activities.
- **Source:** Owner answer.
- **Date:** 2026-11-30.
- **Depends on:** Q018, Q020.


## Q044 — Force majeure and major external disruptions
- **Spine area:** Failure Modes
- **Question:** What should Maurinex do when events outside its control, such as natural disasters, political instability, widespread internet outages or other emergencies, disrupt operations?
- **Context:** Q033–Q035 establish infrastructure resilience, workload management, low-bandwidth and offline-friendly alternatives, and practical payment/connectivity fallbacks.
- **Options presented:** A. Pause operations until normal conditions return. B. Continue remotely wherever possible. C. Assess safety and operational impact, activate practical continuity alternatives, communicate with affected clients and stakeholders, and adjust or suspend commitments fairly. D. Handle each emergency independently without a standard approach. E. Something else.
- **Assistant recommendation:** C, because continuity planning must account for safety, infrastructure and conditions outside the company's control.
- **User answer:** C.
- **Status:** Locked.
- **Decision:** During major external disruptions, Maurinex will assess safety and operational impact, activate practical continuity alternatives, communicate with affected clients and stakeholders, and adjust or suspend commitments fairly.
- **Why:** This balances human safety, operational resilience, stakeholder communication and fair handling of commitments under circumstances Maurinex cannot control.
- **Source:** Owner answer.
- **Date:** 2026-11-30.
- **Depends on:** Q033, Q034, Q035.


## Q045 — Founder-led crisis prioritization
- **Spine area:** Failure Modes
- **Question:** When the founder is personally responsible for several competing problems, how should Maurinex prioritize them?
- **Context:** Maurinex is currently founder-led. The decision should reflect the actual operating structure rather than assume a separate management hierarchy. Q017 establishes Maurinex's accountability; Q019 and Q034 establish capacity and workload management.
- **Options presented:** A. Founder decides based on situation and judgment. B. Prioritize by urgency, severity, client impact and available resources, using founder judgment. C. Handle the most important client commitments first unless safety or serious risks require otherwise. D. Something else.
- **Assistant recommendation:** B, preserving founder authority while providing a rational prioritization framework.
- **User answer:** B.
- **Status:** Locked.
- **Decision:** While Maurinex is founder-led, the founder will prioritize simultaneous problems by urgency, severity, client impact and available resources, applying personal judgment to the situation.
- **Why:** This reflects Maurinex's current structure and helps allocate limited founder time and resources rationally without creating an unnecessary management hierarchy.
- **Source:** Owner answer.
- **Date:** 2026-11-30.
- **Depends on:** Q017, Q019, Q034.


## Q046 — When to stop a project
- **Spine area:** Failure Modes
- **Question:** When should Maurinex stop a project rather than continue if it becomes harmful, impossible to deliver responsibly or fundamentally unviable?
- **Context:** Q018 establishes multi-factor project viability; Q020 establishes exclusions for illegal, harmful or values-conflicting work; Q039 establishes a response to financial unsustainability.
- **Options presented:** A. Only when absolutely impossible to complete. B. When no longer profitable. C. Stop when continued work would be illegal, harmful, unsafe, technically impossible or unreasonably unsustainable, after evaluating responsible alternatives. D. Founder decides based on circumstances. E. Something else.
- **Assistant recommendation:** C, to protect Maurinex's values, clients and long-term sustainability without treating every difficult project as disposable.
- **User answer:** C.
- **Status:** Locked.
- **Decision:** Maurinex should stop a project when continued work would be illegal, harmful, unsafe, technically impossible or unreasonably unsustainable, after evaluating responsible alternatives.
- **Why:** This defines clear stopping conditions while requiring consideration of viable alternatives before ending work.
- **Source:** Owner answer.
- **Date:** 2026-11-30.
- **Depends on:** Q018, Q020, Q039.


## Q047 — Founder accountability for mistakes
- **Spine area:** Failure Modes
- **Question:** If the founder makes a wrong decision that causes a client or Maurinex to suffer a loss, what should happen?
- **Context:** Q014 establishes fair investigation and corrective action; Q017 establishes Maurinex's final accountability; Q042 establishes fact-based, professional responses.
- **Options presented:** A. Correct the mistake and move forward. B. Acknowledge it, apologize where appropriate and correct the damage. C. Acknowledge responsibility, communicate honestly, assess the impact, make reasonable corrections or restitution where justified, and learn from the mistake. D. Founder evaluates each situation and decides what is fair. E. Something else.
- **Assistant recommendation:** C, because accountability must apply to the founder as well as employees and collaborators.
- **User answer:** C.
- **Status:** Locked.
- **Decision:** When the founder makes a mistake that causes loss or harm, the founder will acknowledge responsibility, communicate honestly, assess the impact, make reasonable corrections or restitution where justified, and learn from the mistake.
- **Why:** Maurinex's accountability standards must apply consistently to its founder; responsible correction requires honesty, proportionate remedy and learning.
- **Source:** Owner answer.
- **Date:** 2026-11-30.
- **Depends on:** Q014, Q017, Q042.


## Q048 — Failure Modes coverage confirmation
- **Spine area:** Failure Modes
- **Question:** Is there another significant failure scenario Maurinex should explicitly prepare for beyond those already covered?
- **Context:** Q036–Q047 cover delivery failure, data/security incidents, service outages, financial threats, collaborator loss, client non-response, reputational damage, legal/regulatory changes, external disruptions, founder-led prioritization, project stop conditions and founder accountability.
- **Options presented:** A. No; the major failure scenarios are sufficiently covered for the initial framework. B. Yes; identify additional scenarios now. C. Not sure; audit coverage and recommend gaps.
- **Assistant recommendation:** C, to audit coverage rather than assume everything has been addressed.
- **User answer:** A.
- **Status:** Locked.
- **Decision:** The owner considers the major failure scenarios sufficiently covered for Maurinex's initial framework; no additional scenario is being added at this stage.
- **Why:** This closes the initial Failure Modes review without expanding scope unnecessarily. The coverage can be revisited if operations reveal a material gap.
- **Source:** Owner answer.
- **Date:** 2026-11-30.
- **Depends on:** Q036, Q037, Q038, Q039, Q040, Q041, Q042, Q043, Q044, Q045, Q046, Q047.


## Q049 — Public launch readiness
- **Spine area:** Done
- **Question:** When should the Maurinex platform be considered ready for public launch?
- **Context:** Q001–Q048 establish Maurinex's purpose, audiences, scope, workflows, data practices, constraints and failure responses. This defines the launch-readiness standard, not an implementation authorization.
- **Options presented:** A. When the website looks professional and all pages are present. B. When advertised services, contact methods and essential features work. C. When the platform meets essential business, functional, technical, security, content and user-experience requirements, with critical flows tested successfully. D. When the founder is satisfied and ready. E. Something else.
- **Assistant recommendation:** C, because a professional appearance alone does not establish that a business platform functions reliably or can be trusted.
- **User answer:** C.
- **Status:** Locked.
- **Decision:** Maurinex is ready for public launch when it meets its essential business, functional, technical, security, content and user-experience requirements, and its critical user flows have been tested successfully.
- **Why:** Launch readiness must be demonstrated across the platform's essential requirements and tested user journeys, not judged by appearance or founder satisfaction alone.
- **Source:** Owner answer.
- **Date:** 2026-11-30.
- **Depends on:** Q001–Q048.


## Q050 — Launch validation and testing
- **Spine area:** Done
- **Question:** Who or what should validate that Maurinex is ready for launch?
- **Context:** Q049 establishes that launch readiness requires essential business, functional, technical, security, content and user-experience requirements plus successful testing of critical flows. This decision defines validation methods and accountability.
- **Options presented:** A. Founder personally tests everything. B. Automated tests and technical checks. C. Combine founder review, automated testing, technical/security checks and real-user testing of critical journeys. D. External professionals independently validate everything. E. Something else.
- **Assistant recommendation:** C, because the founder retains final approval but validation should not depend entirely on personal inspection.
- **User answer:** C.
- **Status:** Locked.
- **Decision:** Maurinex launch validation will combine founder review, automated testing, technical and security checks, and real-user testing of critical user journeys.
- **Why:** Multiple validation methods catch different classes of problems; founder review retains ownership while automation, specialist checks and real-user feedback broaden coverage.
- **Source:** Owner answer.
- **Date:** 2026-11-30.
- **Depends on:** Q017, Q049.


## Q051 — Post-launch continuity
- **Spine area:** Done
- **Question:** What happens after launch?
- **Context:** Q049 defines launch readiness; Q050 defines validation and testing.
- **Options:** A. Launch means complete, with essential maintenance only. B. Continuously monitor, maintain and improve based on usage, feedback, performance and business needs. C. Launch completes the initial version; future improvements happen through planned, separately evaluated development phases. D. Something else.
- **Assistant recommendation:** C, to distinguish delivery completion from ongoing business evolution without creating endless uncontrolled development.
- **Owner answer:** C
- **Status:** Locked
- **Decision:** Launch completes the initial version. Improvements after launch are handled through planned, separately evaluated development phases.
- **Why:** This establishes a clear completion point while allowing future development to respond to real usage, feedback, performance and business needs through deliberate prioritization.
- **Source:** Owner answer
- **Date:** 2026-11-30
- **Depends on:** Q049, Q050


## Q052 — Post-launch maintenance accountability
- **Spine area:** Done
- **Question:** Who should be accountable for post-launch maintenance?
- **Context:** Q049 established launch readiness criteria; Q050 established validation/testing; Q051 established that launch completes the initial version and future improvements occur through separately evaluated development phases.
- **Options presented:** A. Founder remains accountable and personally handles maintenance. B. Founder remains accountable but can assign maintenance to internal or external contributors. C. Responsibility is agreed with the client or product owner for each project. D. Maurinex retains accountability for its own products, while client projects follow individual maintenance agreements.
- **Assistant recommendation:** D, to distinguish Maurinex-owned products from client projects.
- **Owner answer:** A.
- **Status:** Locked
- **Decision:** The founder remains accountable for post-launch maintenance and personally handles it.
- **Why:** The current operating model is founder-led, and the owner has chosen to retain direct responsibility for maintenance rather than delegate it or vary accountability by project.
- **Source:** Owner answer
- **Date:** 2026-11-30
- **Depends on:** Q049, Q050, Q051


## Q053 — Project completion and acceptance
- **Spine area:** Done
- **Question:** Who confirms that a client project is officially complete?
- **Context:** Q049 established launch readiness criteria; Q050 established validation/testing; Q051 established post-launch development phases; Q052 established founder-led maintenance accountability.
- **Options presented:** A. Founder confirms completion after verifying requirements. B. Client confirms completion after reviewing and accepting delivery. C. Founder verifies delivery, then client accepts it. D. Original agreement defines completion, with a review and acceptance process.
- **Assistant recommendation:** D, to establish a clear standard and reduce disputes.
- **Owner answer:** D.
- **Status:** Locked
- **Decision:** Project completion is determined by the original agreement, with a defined review and acceptance process.
- **Why:** The agreement establishes the expected deliverables and completion standard, while the review and acceptance process gives both parties a clear way to verify delivery.
- **Source:** Owner answer
- **Date:** 2026-11-30
- **Depends on:** Q049, Q050, Q051, Q052


## Q054 — Disputed project acceptance
- **Spine area:** Done
- **Question:** What happens if a client disputes whether delivered work meets the agreement?
- **Context:** Q053 established that the original agreement defines completion through a review and acceptance process.
- **Options presented:** A. Founder reviews the agreement and evidence, then makes a final determination. B. Client identifies specific unmet requirements for investigation. C. Both parties review disputed items and agree on a resolution. D. Combine B and C, with the founder coordinating a fair resolution.
- **Assistant recommendation:** D.
- **Owner answer:** D.
- **Status:** Locked
- **Decision:** The client may identify specific unmet requirements; both parties review the disputed items and work toward an agreed resolution, with the founder coordinating the process.
- **Why:** This grounds the dispute in the agreed requirements, gives the client a fair opportunity to explain the issue, and keeps Maurinex accountable for coordinating a reasonable resolution.
- **Source:** Owner answer
- **Date:** 2026-11-30
- **Depends on:** Q053


## Q055 — Project record retention after closure
- **Spine area:** Done
- **Question:** Once a project is accepted and closed, how should its records be handled?
- **Context:** Q031 established defined retention periods, security controls, backups and appropriate deletion procedures based on data type and legal/business needs. Q053–Q054 established project acceptance and dispute handling.
- **Options presented:** A. Keep all records indefinitely. B. Retain records for defined periods based on legal, financial, operational and business needs, then securely delete what is no longer needed. C. Keep essential records, deleting working files and unnecessary data after closure. D. Combine defined retention periods with selective retention and deletion.
- **Assistant recommendation:** D, to preserve important records without accumulating unnecessary client data.
- **Owner answer:** D.
- **Status:** Locked
- **Decision:** Maurinex will apply defined retention periods and selectively retain essential project records, securely deleting working files and other data when they are no longer needed.
- **Why:** This balances legal, financial, operational and business recordkeeping needs with data minimization and responsible deletion.
- **Source:** Owner answer
- **Date:** 2026-11-30
- **Depends on:** Q031, Q053, Q054


## Q056 — Use of client work in portfolios and promotion
- **Spine area:** Done
- **Question:** Can Maurinex use completed client projects as portfolio or promotional material?
- **Context:** Q030 established role-based access and client visibility; Q031 and Q055 established responsible data protection and retention; Q053–Q054 established project acceptance and dispute handling.
- **Options presented:** A. Freely use completed projects. B. Require explicit client permission. C. Use anonymized work without permission. D. Require permission for identifiable work and use carefully anonymized examples only when identity and confidential information are genuinely protected.
- **Assistant recommendation:** D, to protect client trust while allowing Maurinex to demonstrate its work.
- **Owner answer:** D.
- **Status:** Locked
- **Decision:** Maurinex may use identifiable client work for portfolio or promotional purposes only with the client's explicit permission. Anonymized examples may be used without permission only when the client's identity and confidential information are genuinely protected.
- **Why:** This balances legitimate portfolio and marketing needs with client privacy, confidentiality and trust.
- **Source:** Owner answer
- **Date:** 2026-11-30
- **Depends on:** Q030, Q031, Q053, Q054, Q055


## Q057 — Client testimonials and reviews
- **Spine area:** Done
- **Question:** How should Maurinex handle client testimonials and reviews?
- **Context:** Q015 established appropriate follow-ups and mutually beneficial long-term partnerships. Q056 established permission requirements for using client work in portfolios and promotion.
- **Options presented:** A. Request testimonials after successful projects and publish with permission. B. Allow independent client reviews without actively requesting them. C. Invite honest feedback, request permission before publishing testimonials, and never alter the meaning of a client's words. D. Avoid public testimonials and rely on the portfolio alone.
- **Assistant recommendation:** C, to encourage genuine feedback without manufacturing or manipulating reputation.
- **Owner answer:** C.
- **Status:** Locked
- **Decision:** Maurinex may invite honest client feedback and request testimonials, but must obtain permission before publishing them and preserve the meaning of the client's words.
- **Why:** This supports authentic reputation-building while respecting client consent and testimonial integrity.
- **Source:** Owner answer
- **Date:** 2026-11-30
- **Depends on:** Q015, Q056


## Q058 — Requests after project acceptance
- **Spine area:** Done
- **Question:** What should Maurinex do when a client requests a service or feature after the project has been accepted?
- **Context:** Q012 established reasonable in-scope revisions and separate quotes for additional work or major changes. Q013 established limited post-delivery support and optional paid maintenance. Q053–Q054 established acceptance and dispute handling.
- **Options presented:** A. Always treat it as new paid work. B. Check the original agreement and support obligations first. C. Handle small requests as goodwill and quote substantial additions separately. D. Combine agreement review with reasonable goodwill.
- **Assistant recommendation:** D, to protect the original scope while allowing reasonable goodwill.
- **Owner answer:** D.
- **Status:** Locked
- **Decision:** Maurinex will first determine whether a post-acceptance request falls under the original agreement or existing support obligations. Requests outside those obligations may be handled as reasonable goodwill when appropriate, while substantial additions are quoted separately.
- **Why:** This respects the agreed scope and support commitments while preserving flexibility for proportionate goodwill and clearly priced additional work.
- **Source:** Owner answer
- **Date:** 2026-11-30
- **Depends on:** Q012, Q013, Q053, Q054


## Q059 — Project handover documentation
- **Spine area:** Done
- **Question:** Should Maurinex formally document project handover at completion?
- **Context:** Q013 established limited post-delivery support and optional ongoing maintenance. Q053–Q055 established completion, acceptance, dispute handling and record retention.
- **Options presented:** A. Full handover documentation for every project. B. Only for complex projects or projects involving ongoing maintenance. C. Only when requested by the client. D. Basic handover for all projects, with detailed documentation for complex projects.
- **Assistant recommendation:** D, to create consistency without imposing unnecessary documentation work on small projects.
- **Owner answer:** D.
- **Status:** Locked
- **Decision:** Every completed project receives a basic handover record; complex projects receive more detailed handover documentation appropriate to their needs.
- **Why:** A consistent minimum handover supports clarity and continuity, while scaling documentation effort to project complexity.
- **Source:** Owner answer
- **Date:** 2026-11-30
- **Depends on:** Q013, Q053, Q054, Q055


## Q060 — Minimum handover record contents
- **Spine area:** Done
- **Question:** What should the handover record include at minimum?
- **Context:** Q059 established a basic handover record for every completed project and more detailed documentation for complex projects.
- **Options presented:** A. Final deliverables and completion summary. B. Deliverables, relevant access credentials or ownership transfer, and basic usage instructions. C. Deliverables, ownership/access arrangements, documentation, known limitations and applicable support terms. D. A project-specific checklist based on the client agreement.
- **Assistant recommendation:** C, with contents adapted to the project and credentials transferred securely rather than casually included in the handover document.
- **Owner answer:** C.
- **Status:** Locked
- **Decision:** The minimum handover record covers deliverables, ownership and access arrangements, documentation, known limitations, and applicable support terms.
- **Why:** These elements clarify what was delivered, who controls and can access it, how it should be used, what limitations remain, and what support obligations apply. Sensitive credentials must be transferred securely.
- **Source:** Owner answer
- **Date:** 2026-11-30
- **Depends on:** Q059


## Q061 — Client-initiated early project termination
- **Spine area:** Done
- **Question:** How should Maurinex handle a project when the client wants to terminate it before completion?
- **Context:** Q009 established installments while keeping scope intact; Q014 established fair investigation and corrective action for complaints; Q053–Q060 established acceptance, dispute handling, retention and handover.
- **Options presented:** A. Stop immediately and charge for completed work. B. Review the agreement, work completed, expenses and outstanding obligations, then calculate a fair settlement. C. Require full original price regardless of progress. D. Handle case by case through discussion, with a documented agreement on termination, payment and asset handover.
- **Assistant recommendation:** D, guided by the original agreement and a fair accounting.
- **Owner answer:** D.
- **Status:** Locked
- **Decision:** Early termination initiated by a client is handled case by case through discussion and a documented agreement covering termination, payment, and asset handover, taking the original agreement, completed work, expenses and outstanding obligations into account.
- **Why:** This allows fair, context-sensitive closure while protecting both parties and documenting what happens to payment and project assets.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q009, Q014, Q053, Q054, Q055, Q059, Q060


## Q062 — Maurinex-initiated project termination
- **Spine area:** Done
- **Question:** What happens when Maurinex itself needs to terminate a client project?
- **Context:** Q020 established exclusions for illegal, harmful or value-conflicting work. Q046 established conditions under which work should stop. Q061 established documented fair closure for client-initiated termination.
- **Options presented:** A. Terminate when necessary with notice and settlement. B. Only terminate for serious breaches, illegality, safety concerns or impossibility. C. Terminate for any legitimate business reason with fair closure. D. Combine B and C, with notice and fair settlement where practicable.
- **Assistant recommendation:** D, to protect Maurinex from harmful or unviable projects while treating termination responsibly.
- **Owner answer:** D.
- **Status:** Locked
- **Decision:** Maurinex may terminate projects for serious breach, illegality, safety concerns, impossibility or other legitimate business reasons, with appropriate notice and a fair settlement and closure process where practicable.
- **Why:** This preserves the ability to exit projects that cannot responsibly continue while requiring clear communication and fair treatment of outstanding work and obligations.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q020, Q046, Q061


## Q063 — Client deliverables and intellectual property ownership
- **Spine area:** Done
- **Question:** How should Maurinex handle intellectual property ownership of client deliverables?
- **Context:** Q016 established collaboration and partnerships; Q017 established Maurinex's quality accountability; Q053–Q060 established acceptance, handover and documentation practices.
- **Options presented:** A. Client owns everything created for the project once payment is completed. B. Maurinex retains ownership but licenses deliverables to clients. C. Ownership and usage rights are defined individually, including third-party assets and reusable components. D. Custom deliverables belong to the client after agreed payment, while Maurinex retains reusable tools, frameworks, pre-existing assets and third-party components subject to their licenses.
- **Assistant recommendation:** D, to distinguish client-specific work from reusable Maurinex assets and third-party licensing.
- **Owner answer:** D.
- **Status:** Locked
- **Decision:** Custom deliverables belong to the client after agreed payment. Maurinex retains ownership of reusable tools, frameworks and pre-existing assets; third-party components remain subject to their applicable licenses.
- **Why:** This provides clients ownership of paid custom work while protecting Maurinex's reusable intellectual property and respecting third-party rights.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q016, Q017, Q059, Q060


## Q064 — Reuse of general knowledge and experience
- **Spine area:** Done
- **Question:** Should Maurinex be allowed to reuse techniques, know-how and general experience gained while working on client projects?
- **Context:** Q063 established that custom deliverables belong to the client after agreed payment, while Maurinex retains reusable tools, frameworks and pre-existing assets; third-party components remain licensed.
- **Options presented:** A. Freely reuse everything, including project code and designs. B. Reuse general knowledge, skills, techniques and experience, but not client-owned deliverables or confidential information. C. No reuse of anything learned or created. D. Define reuse rights individually in each agreement.
- **Assistant recommendation:** B, to permit continued learning and expertise development while protecting client property and confidentiality.
- **Owner answer:** B.
- **Status:** Locked
- **Decision:** Maurinex may reuse general skills, knowledge, techniques and experience acquired through client projects, but may not reuse client-owned deliverables or confidential information without authorization.
- **Why:** General professional expertise can grow and be applied across projects without violating client ownership or confidentiality.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q063


## Q065 — Third-party assets, software and licenses
- **Spine area:** Done
- **Question:** How should Maurinex handle third-party assets, software, fonts, plugins and licenses used in client projects?
- **Context:** Q063 established client deliverable ownership and Maurinex retained reusable assets, with third-party components subject to their licenses.
- **Options presented:** A. Maurinex manages licensing and informs the client. B. Client handles all third-party licenses. C. Responsibility, costs, restrictions, ownership and renewal obligations are disclosed and agreed before use. D. Avoid third-party assets whenever possible.
- **Assistant recommendation:** C, to prevent hidden licensing costs and clarify ongoing obligations.
- **Owner answer:** C.
- **Status:** Locked
- **Decision:** Third-party licensing responsibilities, costs, restrictions, ownership and renewal obligations must be disclosed and agreed before assets, software, fonts, plugins or other licensed components are used.
- **Why:** This ensures transparency, informed client decisions and compliance with applicable license terms.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q063


## Q066 — Client account and infrastructure ownership
- **Spine area:** Done
- **Question:** Who owns and controls the accounts, domains and infrastructure created for a client project?
- **Context:** Q063–Q065 established ownership of deliverables, reusable IP and third-party licensing responsibilities; Q060 established handover expectations.
- **Options presented:** A. Maurinex owns and manages everything. B. Client owns accounts and infrastructure, while Maurinex receives working access. C. Ownership, administrator access, billing and transfer arrangements are clearly agreed per project. D. Maurinex initially manages everything and transfers control after final payment.
- **Assistant recommendation:** C, to prevent ownership and access disputes.
- **Owner answer:** C.
- **Status:** Locked
- **Decision:** Account, domain and infrastructure ownership, administrator access, billing responsibility and transfer arrangements must be clearly established in the agreement for each project.
- **Why:** Projects may have different operational arrangements, but explicit agreements prevent ambiguity and disputes involving domains, hosting, cloud infrastructure, social media and subscriptions.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q060, Q063, Q064, Q065


## Q067 — Client credential sharing and access security
- **Spine area:** Done
- **Question:** How should Maurinex handle a client who wants to share their account passwords directly with Maurinex?
- **Context:** Q030 established role-based access and need-to-know permissions; Q037 established formal data-security incident handling; Q066 established account ownership and access arrangements.
- **Options presented:** A. Accept passwords when necessary, provided they are handled securely. B. Prefer delegated access, role-based permissions or temporary access whenever possible, avoiding direct password sharing. C. Accept password sharing only when no alternative exists, with safeguards, and remove or rotate access afterward. D. Prefer safer delegated access, but use controlled temporary credentials when unavoidable.
- **Assistant recommendation:** D.
- **Owner answer:** D.
- **Status:** Locked
- **Decision:** Maurinex should prefer delegated, role-based or temporary access and avoid direct password sharing; controlled temporary credentials may be used only when safer alternatives are unavailable, with appropriate safeguards and removal or rotation afterward.
- **Why:** This reduces credential exposure and preserves a workable fallback when platforms or client circumstances do not support delegated access.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q030, Q037, Q066


## Q068 — Client communication channels and records
- **Spine area:** Done
- **Question:** How should Maurinex handle client communication channels and project conversations?
- **Context:** Q011 established communication frequency and transparency; Q053–Q060 established agreement, acceptance, record retention and handover documentation.
- **Options presented:** A. Any channel the client prefers. B. Official Maurinex channels only. C. Flexible channels, but formal decisions, approvals, agreements and project records preserved in an official documented channel. D. Email only.
- **Assistant recommendation:** C, to maintain convenience without losing important project decisions.
- **Owner answer:** C.
- **Status:** Locked
- **Decision:** Maurinex may use convenient communication channels, but important decisions, approvals, agreements and project records must be preserved in an official documented channel.
- **Why:** This accommodates clients while ensuring critical project information remains traceable and accessible for accountability and continuity.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q011, Q053, Q055, Q059, Q060


## Q069 — Client project files and working assets
- **Spine area:** Done
- **Question:** How should Maurinex handle client project files and working assets during active projects?
- **Context:** Q028–Q031 established data categories, sources, access controls, retention and security; Q037 established incident handling; Q059–Q060 established handover expectations.
- **Options presented:** A. Store everything locally on the founder's computer. B. Organized project storage with backups and controlled access. C. Any convenient storage method provided files are available. D. Standardized project storage with access controls, backups, versioning where appropriate and recovery procedures.
- **Assistant recommendation:** D, to reduce loss, version confusion and unauthorized access.
- **Owner answer:** D.
- **Status:** Locked
- **Decision:** Maurinex should use a standardized project-storage system with access controls, backups, versioning where appropriate and recovery procedures.
- **Why:** Consistent storage and safeguards support continuity, confidentiality, collaboration and recoverability as project volume grows.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q028, Q029, Q030, Q031, Q037, Q059, Q060


## Q070 — Core Flow 1 trigger: client inquiry to project delivery
- **Pass:** Pass 2 — Depth
- **Core Flow:** Q024 — Client inquiry to project delivery
- **Question:** What should trigger the inquiry-to-project-delivery process?
- **Options presented:** A. Any inquiry, even if the request is not yet clearly defined. B. Only when the client has identified the exact service. C. When the client expresses serious interest and Maurinex begins assessment. D. When a formal project request or proposal is submitted.
- **Assistant recommendation:** A, because helping clarify the client's problem is part of Maurinex's value proposition.
- **Owner answer:** A.
- **Status:** Locked
- **Decision:** The inquiry-to-project-delivery flow begins when a potential client contacts Maurinex with an inquiry, even if the request is not yet clearly defined.
- **Why:** Maurinex can help clients identify and clarify their problem or needs, so the flow should begin at initial contact rather than requiring a fully specified request.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q023, Q024


## Q071 — Core Flow 1 first step: understand the inquiry
- **Pass:** Pass 2 — Depth
- **Core Flow:** Q024 — Client inquiry to project delivery
- **Question:** After the initial inquiry, what should Maurinex do first?
- **Options presented:** A. Immediately recommend a service based on the first message. B. Send a standardized intake form before discussion. C. Communicate to understand the problem, needs, expectations, context and constraints before recommending a solution. D. Schedule a formal consultation for every inquiry.
- **Assistant recommendation:** C, to avoid prescribing prematurely while retaining flexibility.
- **Owner answer:** C.
- **Status:** Locked
- **Decision:** After an inquiry, Maurinex should communicate with the client to understand the problem, needs, expectations, context and constraints before recommending a solution.
- **Why:** A grounded assessment supports tailored recommendations without imposing unnecessary forms or meetings on every client.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q070, Q023, Q018


## Q072 — Core Flow 1 assessment before proposal
- **Pass:** Pass 2 — Depth
- **Core Flow:** Q024 — Client inquiry to project delivery
- **Question:** Once Maurinex understands the client's needs, what happens next?
- **Options presented:** A. Price immediately and determine execution afterward. B. Evaluate feasibility, scope, resources, risks and value before proposing. C. Create a detailed proposal for every inquiry. D. Let the client dictate the solution and requirements.
- **Assistant recommendation:** B.
- **Owner answer:** B.
- **Status:** Locked
- **Decision:** After understanding the client's needs, Maurinex evaluates feasibility, scope, resources, risks and value before deciding what solution to propose.
- **Why:** This evaluation supports responsible commitments, appropriate pricing and sustainable project delivery.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q018, Q071


## Q073 — Core Flow 1 proposal contents
- **Pass:** Pass 2 — Depth
- **Core Flow:** Q024 — Client inquiry to project delivery
- **Question:** What must a client proposal clearly communicate?
- **Options presented:** A. Service name and price only. B. Scope, deliverables and price, with other details later. C. Proposed solution, scope, deliverables, pricing/payment terms, timeline, responsibilities, limitations and applicable support/revision terms. D. Flexible estimate adjustable freely after work begins.
- **Assistant recommendation:** C, to establish clear expectations and boundaries.
- **Owner answer:** C.
- **Status:** Locked
- **Decision:** Client proposals should clearly communicate the proposed solution, scope, deliverables, pricing and payment terms, timeline, responsibilities, limitations, and applicable support or revision terms.
- **Why:** Clear proposals help both parties understand commitments, expectations, cost and boundaries before work begins.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q012, Q009, Q053, Q058, Q072


## Q074 — Core Flow 1 authorization to begin execution
- **Pass:** Pass 2 — Depth
- **Core Flow:** Q024 — Client inquiry to project delivery
- **Question:** What formally authorizes Maurinex to begin executing a client project?
- **Options presented:** A. Verbal interest. B. Proposal acceptance regardless of payment or agreement. C. Proposal approval, an agreed contract or documented agreement, and any required initial payment or milestone conditions satisfied. D. Begin immediately and formalize afterward.
- **Assistant recommendation:** C, to establish clear authorization and resource commitment.
- **Owner answer:** C.
- **Status:** Locked
- **Decision:** Maurinex begins execution after client approval of the proposal, an agreed contract or documented agreement, and satisfaction of any required initial payment or milestone conditions.
- **Why:** This establishes authorization, documented expectations and any financial prerequisites before committing resources.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q009, Q053, Q061, Q073


## Q075 — Core Flow 1 project preparation before execution
- **Pass:** Pass 2 — Depth
- **Core Flow:** Q024 — Client inquiry to project delivery
- **Question:** Once a project is formally authorized, what should happen immediately before actual work begins?
- **Options presented:** A. Start immediately using the proposal alone. B. Organize the project, confirm requirements and assets, prepare tools/resources, establish milestones and internal priorities, and communicate the kickoff plan. C. Wait passively for the client to send everything. D. Hold a mandatory kickoff meeting for every project.
- **Assistant recommendation:** B, for organized execution without mandatory meetings.
- **Owner answer:** B.
- **Status:** Locked
- **Decision:** Before work begins, Maurinex organizes the project, confirms requirements and assets, prepares tools and resources, establishes milestones and internal priorities, and communicates the kickoff plan to the client.
- **Why:** This creates a deliberate transition from authorization to execution, clarifies readiness and supports organized delivery without imposing a meeting on every project.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q024, Q073, Q074


## Q076 — Core Flow 1 tracking and communication during execution
- **Pass:** Pass 2 — Depth
- **Core Flow:** Q024 — Client inquiry to project delivery
- **Question:** How should Maurinex track progress and manage the project while work is underway?
- **Options presented:** A. Informal memory and conversations. B. Internal tracking, communicate only when asked. C. Organized internal tracking and meaningful communication of progress, decisions, delays or issues according to project needs. D. Daily reports for every project.
- **Assistant recommendation:** C, combining organized management with appropriate client communication.
- **Owner answer:** C.
- **Status:** Locked
- **Decision:** Maurinex maintains organized internal task and progress tracking, and communicates meaningful progress, decisions, delays or issues according to the project's needs.
- **Why:** This supports execution visibility, accountability and client confidence without unnecessary reporting overhead.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q011, Q034, Q075


## Q077 — Core Flow 1 milestone review and client feedback
- **Pass:** Pass 2 — Depth
- **Core Flow:** Q024 — Client inquiry to project delivery
- **Question:** When Maurinex completes a milestone or deliverable requiring client input, how should review work?
- **Options presented:** A. Continue without review unless client complains. B. Present milestone/deliverable for review, request feedback or approval when required, and resolve agreed revisions before proceeding where applicable. C. Review only at the end. D. Require written approval for every minor task.
- **Assistant recommendation:** B, to establish useful checkpoints without creating unnecessary approval bottlenecks.
- **Owner answer:** B.
- **Status:** Locked
- **Decision:** Maurinex presents milestones or deliverables for review, requests feedback or approval when required, and resolves agreed revisions before proceeding where applicable.
- **Why:** Appropriate review checkpoints ensure alignment and catch issues while preserving efficient execution.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q012, Q053, Q075, Q076


## Q078 — Core Flow 1 out-of-scope change requests
- **Pass:** Pass 2 — Depth
- **Core Flow:** Q024 — Client inquiry to project delivery
- **Question:** If a client requests a change outside the agreed scope during execution, what should Maurinex do?
- **Options presented:** A. Do it automatically. B. Refuse all changes after project start. C. Assess the change, explain its cost, timeline and scope impact, agree the adjustment with the client and document it before proceeding. D. Complete it first and charge afterward.
- **Assistant recommendation:** C, to manage scope changes transparently.
- **Owner answer:** C.
- **Status:** Locked
- **Decision:** Maurinex assesses out-of-scope change requests, explains their impact on cost, timeline and scope, agrees on the adjustment with the client, and documents it before proceeding.
- **Why:** This preserves client choice while preventing unapproved scope expansion, unexpected charges and delivery disputes.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q012, Q053, Q058, Q073, Q076


## Q079 — Core Flow 1 internal quality control before client presentation
- **Pass:** Pass 2 — Depth
- **Core Flow:** Q024 — Client inquiry to project delivery
- **Question:** Before presenting completed work to the client, what quality-control process should Maurinex follow?
- **Options presented:** A. Deliver once work appears finished. B. Basic visual check only. C. Verify deliverables against agreed requirements, test relevant functionality, inspect quality, correct identified issues and complete internal review before client presentation. D. Let the client discover problems during final review.
- **Assistant recommendation:** C, to operationalize Maurinex's accountability and review commitment.
- **Owner answer:** C.
- **Status:** Locked
- **Decision:** Before presenting completed work, Maurinex verifies deliverables against agreed requirements, tests relevant functionality, inspects quality, corrects identified issues and completes an internal review.
- **Why:** A consistent quality-control step reduces avoidable defects and ensures client-facing work is checked against the agreed scope and quality expectations.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q017, Q050, Q073, Q077


## Q080 — Core Flow 1 client delivery presentation
- **Pass:** Pass 2 — Depth
- **Core Flow:** Q024 — Client inquiry to project delivery
- **Question:** After internal quality control, how should Maurinex deliver completed work to the client?
- **Options presented:** A. Send files or links with minimal explanation. B. Present deliverables clearly, explain what was completed, provide access and relevant documentation, identify known limitations and explain next steps. C. Provide a full technical handover for every project. D. Give access and let the client explore independently.
- **Assistant recommendation:** B, matching the basic handover for all projects and detailed handover for complex projects.
- **Owner answer:** B.
- **Status:** Locked
- **Decision:** Maurinex presents deliverables clearly, explains what was completed, provides access and relevant documentation, identifies known limitations and explains the next steps.
- **Why:** A clear delivery presentation helps clients understand and use what they received, while setting appropriate expectations about limitations and follow-up.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q059, Q060, Q063, Q073, Q079


## Q081 — Client acceptance after delivery
- **Pass:** Pass 2 — Depth, Core Flow 1 (Inquiry-to-project-delivery)
- **Status:** Locked
- **Decision:** Follow the acceptance and review process agreed before work began, obtain client confirmation where required, and address reported issues under the agreement.
- **Why:** Acceptance should follow the project's documented terms rather than an arbitrary automatic rule, while preserving a fair process for both Maurinex and the client.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q053, Q054, Q080


## Q082 — Final payment and financial closure
- **Pass:** Pass 2 — Depth
- **Area:** Core Flow 1 — Inquiry-to-project delivery
- **Status:** Locked
- **Decision:** After client acceptance, verify the agreed payment milestones, collect any outstanding balance, issue a payment record, and mark the project financially closed.
- **Why:** Financial closure should follow the agreed payment terms and leave a clear record of settlement.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q073, Q074, Q081


## Q083 — Formal project closure
- **Pass:** Pass 2 — Depth
- **Area:** Core Flow 1 — Inquiry-to-project delivery
- **Status:** Locked
- **Decision:** After financial closure, complete a project closure checklist: confirm handover, organize project records, document outstanding limitations or obligations, and communicate closure to the client.
- **Why:** Formal closure ensures the project is properly handed over, documented, and no unresolved obligations are overlooked.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q059, Q060, Q081, Q082


## Q084 — Requests after project closure
- **Pass:** Pass 2 — Depth
- **Area:** Core Flow 1 — Inquiry-to-project delivery
- **Status:** Locked
- **Decision:** Assess whether a post-closure request falls under existing support or warranty obligations, corrects accepted work, or constitutes genuinely new work; handle it under the appropriate process.
- **Why:** This distinguishes existing obligations from new scope and prevents confusion about responsibilities, pricing, and project status.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q013, Q053, Q058, Q081, Q083


## Q085 — Measuring project success
- **Pass:** Pass 2 — Depth
- **Area:** Core Flow 1 — Inquiry-to-project delivery
- **Status:** Locked
- **Decision:** Measure project success through a combination of client satisfaction, fulfillment of agreed requirements, quality, delivery performance, financial outcome, and whether the solution achieves its intended purpose.
- **Why:** Successful delivery must account for both execution and the value the client was meant to receive.
- **Source:** Owner answer
- **Date:** 2026-12-01
- **Depends on:** Q018, Q049, Q053, Q081, Q082


## Pass 2 Audit Checkpoint — Core Flow 1 (2026-12-01)

**Review scope:** Q070–Q085, checked against the governing anti-repetition rule and earlier locked decisions.

| Entries | Audit finding | Treatment |
|---|---|---|
| Q070–Q080 | Define the inquiry-to-delivery trigger and operational sequence: understand needs, assess, propose, authorize, prepare, track, review, manage scope changes, quality-check and present deliverables. | Retain as substantive workflow-depth decisions. |
| Q081 | Client acceptance substantially overlaps Q053 (agreed acceptance process) and Q054 (handling unmet requirements/disputes). | Retain as an operational clarification; do not ask a second acceptance-policy question. |
| Q082 | Final settlement, payment record and financial closure add a distinct post-acceptance step beyond proposal/payment terms in Q073–Q074. | Retain as a substantive workflow step. |
| Q083 | Formal closure checklist largely consolidates handover and documentation in Q059–Q060, retention in Q055, and communication/storage controls in Q068–Q069. | Retain as a concise consolidation; do not ask another general closure question. |
| Q084 | Post-closure request classification overlaps support terms in Q013 and additional-request handling in Q058. | Retain as a useful clarification; no follow-up question unless a concrete unresolved boundary emerges. |
| Q085 | Success measurement relates to completion/testing in Q049–Q050, but adds client satisfaction, financial outcome and achievement of intended purpose. | Retain as a distinct outcome-measurement decision. |

**Audit conclusion:** Q070–Q080 and Q082 provide the substantive workflow sequence. Q081, Q083 and Q084 are overlapping clarifications, not grounds for more questions on those same policies. Q085 adds outcome measurement. Existing failure-mode decisions, including Q036, Q041, Q046, Q047 and Q061–Q062, already cover delivery failure, client nonresponse, stopping work, founder error and termination. Do not generate another generic Core Flow 1 failure question without identifying a specific uncovered failure and user impact.

**Next-question gate:** Before every new question, compare it against all relevant locked decisions, including earlier Q&A, and classify it as (1) genuinely new decision, (2) necessary clarification/confirmation, or (3) duplicate. Ask only categories 1 or 2, explain why it earns a place, and record the audit result with each new ledger answer. If the audit finds no useful question, state that and move to the next uncovered part of the Spine/Pass rather than inventing one.

**Pass 2 status:** Core Flow 1's trigger, main steps, expected outcome and major failure handling are sufficiently represented by Q024, Q036, Q041, Q046–Q047, Q053–Q060, Q070–Q085 and related locked decisions. Treat Core Flow 1 depth as covered for now; revisit only if Pass 3 adversarial testing exposes a concrete gap. Continue Pass 2 with Core Flow 2 (Q025), then Core Flow 3 (Q026) and the other essential flows identified in Pass 1.

**Current-state correction:** This checkpoint supersedes the stale Current State text earlier in this ledger. The latest recorded question is Q085; Q086 has not been answered or locked. The ledger contains 85 numbered question headings (through Q085) and 85 entries explicitly marked Locked, 1 Open and 0 Deferred by the entry-status format. These counts are a ledger-format count, not proof that all eight Spine areas or all Pass 2 flows are complete.


## Repository Audit — Product and Website Reality Check (2026-12-01)

**Audit direction:** Reassessment must primarily inspect Maurinex as an actual company and its website as a public-facing product. Do not turn ordinary founder responsibilities into artificial questions. Use source code, content, project structure, integrations and available test evidence to identify concrete gaps. Ask the owner only for decisions that cannot be established from evidence or that require founder authority. No website implementation or deployment is authorized by this audit.

**Evidence scope inspected:** Current default-branch source for `src/App.jsx`, `src/ContactPage.jsx`, `src/MobileServicesPage.jsx`, `src/data/services.js`, `src/i18n.jsx`, `src/PrivacyPage.jsx`, `src/TermsPage.jsx`, `src/MobileAboutPage.jsx`, `src/MobileHowWorkPage.jsx`, `src/components/ServicesPortal.jsx`, `src/components/MobileNav.jsx`, `index.html`, `package.json`, `netlify.toml`, and selected Netlify functions. These are source-level observations; live-browser behavior and production environment configuration have not yet been independently verified.

### Findings

| ID | Finding | Evidence | Assessment |
|---|---|---|---|
| WEB-001 | Contact experience does not submit a form to a Maurinex endpoint. The page instead prepares email composition or WhatsApp messages. The `submitted` state is unused, and a phone field exists in state but is not rendered as an input. | `src/ContactPage.jsx` | High-priority conversion-flow gap and misleading form expectations. Verify intended contact experience and test each channel. |
| WEB-002 | Privacy page says Formspree processes the contact form, but the inspected contact implementation does not call Formspree. It also mentions Cloudflare infrastructure without source-level evidence establishing the exact data flow. | `src/PrivacyPage.jsx`, `src/ContactPage.jsx` | High-priority policy/implementation mismatch. Privacy disclosures must describe actual providers and data paths. |
| WEB-003 | Service data and both desktop/mobile service portals render five service categories: Web & Identity, Video Editing, Maurinex Media Setup, Streaming Setup and Tech Support. The locked business scope lists six categories, including Brand & Identity separately. | `src/data/services.js`, `src/MobileServicesPage.jsx`, `src/components/ServicesPortal.jsx`, Q021 | Scope/presentation mismatch. Brand & Identity appears bundled under Web & Identity; owner must not be asked to reconfirm the already-locked six-category scope. |
| WEB-004 | Desktop service cards display availability statements such as “Limited — 1 spot available,” “No upfront commitment” and “Open — no waitlist” using hardcoded tier-index percentages, not live capacity or booking data. | `src/components/ServicesPortal.jsx`, `TIER_CAP` and `svcTierCtaNote` | High-priority trust risk if users interpret these as current operational facts. |
| WEB-005 | Terms say the remaining balance is due upon delivery before final files are handed over; Q082 records collection of outstanding balance after client acceptance. The precise sequence/meaning of “delivery,” “acceptance” and final handover may be inconsistent. | `src/TermsPage.jsx`, Q073–Q074, Q081–Q082 | Needs reconciliation before changing either the public terms or the locked workflow. Do not silently choose one. |
| WEB-006 | Public identity copy describes a solo operation and founder-led delivery, while the locked company model is a hybrid service company and owned-product ecosystem. The current homepage/about content is strongly founder/portfolio-centered. | `src/PrivacyPage.jsx`, `src/i18n.jsx`, `src/MobileAboutPage.jsx`, Q003, Q021 | Positioning gap to evaluate against the intended Maurinex identity; founder visibility may remain, but should not accidentally define the whole company. |
| WEB-007 | Homepage Instagram links in the desktop contact/footer areas use `href="#"`, while the dedicated contact page links to the official Instagram profile. | `src/App.jsx`, `src/ContactPage.jsx` | Concrete navigation defect; verify all social destinations consistently. |
| WEB-008 | The homepage mobile experience is a shortcut hub rather than the desktop homepage sections, with separate About, Services and How pages. | `src/App.jsx`, `src/MobileAboutPage.jsx`, `src/MobileServicesPage.jsx`, `src/MobileHowWorkPage.jsx` | Intentional architecture may be valid, but content parity and discoverability need review across form factors. |
| WEB-009 | The project includes a separate `/mx-control/` administration interface and numerous Netlify functions for licenses, project databases, support tickets, environment settings and payment/SMS workflows. | `public/mx-control/*`, `netlify/functions/*` | Significant operational subsystem. Audit authorization boundaries, environment configuration, retention/deletion behavior and failure handling separately; do not infer production readiness from code presence. |
| WEB-010 | Repository notes record a previous Lighthouse result with FCP around 7.5s and LCP around 12.1s, and describe a large global stylesheet and expensive visual effects. The report is historical and must be rerun under controlled conditions before treating those numbers as current. | `THINGS TO DO .txt`, `lightouse report.json`, `src/index.css`, `src/mobile.css` | Performance is a known concern requiring fresh measurement, not another founder-policy question. |

### Revised audit procedure

1. Inspect the public experience and source implementation before questioning.
2. Map each finding to the already-locked decisions so the owner is not asked to repeat settled scope.
3. Classify findings as verified source fact, inferred risk, or requiring live/production verification.
4. Prioritize by client impact, trust, revenue/conversion, security/privacy, and technical severity.
5. Present concrete evidence and a proposed resolution. Ask only where the intended behavior or business choice is genuinely unknown.
6. After every new owner answer, run an anti-repetition and contradiction check against the full ledger before selecting the next useful item.
7. Keep discovery separate from implementation. No code, public policy, pricing or deployment changes without explicit authorization.

**Next audit work:** Inspect remaining project routes, work/portfolio claims, translation coverage, actual backend endpoint exposure and access controls, and production behavior. Then consolidate findings into a prioritized gap register. Do not resume generic Pass 2 founder Q&A until the code-backed audit identifies a concrete decision that requires the owner's input.


## Capability and Advertised-Promise Audit (2026-12-01)

**Owner's added requirement:** Verify that the founder can actually deliver what Maurinex advertises. Catalogue inclusion alone is not proof of delivery capability. Every advertised deliverable, tier, time commitment and support promise must be checked against demonstrated skill, tools/equipment, repeatable workflow, available capacity, dependencies and quality assurance.

### Capability states

- **Ready to deliver:** Demonstrated ability, adequate tools/access, repeatable workflow, realistic capacity and a way to verify quality.
- **Deliverable with conditions:** Feasible only with clearly stated prerequisites, client-provided assets, collaborators, paid third-party tools, limited scope, or other disclosed constraints.
- **Not ready yet:** Missing skill, equipment, access, workflow, tested integration or sustainable capacity.
- **Unverified:** Evidence is insufficient to assign one of the above. Do not market this as ready until verified.

A founder's confidence or willingness to learn is not proof. A prototype is not automatically production-ready. A single successful delivery does not establish unlimited capacity.

### Preliminary evidence map (not final readiness decisions)

| Service area | Evidence already available | Main promises requiring verification |
|---|---|---|
| Web Development | Portfolio lists MaurAIR, MaurTransfer, Victoria's Platform and MCCEE. Repository demonstrates a React/Vite website, Netlify functions, database/auth-related administration interfaces and multilingual UI. | Whether each advertised tier can be delivered and maintained reliably; production authentication, database, payments, stores, integrations, security, backups, handover and ongoing support. |
| Brand & Identity | User is a graphic designer; repository contains brand-related assets and a Brand Foundation package. | Original logo/identity quality, vector/source-file workflow, brand guidelines, print-ready exports, revision workflow, social account setup/access security, and a credible portfolio of finished client work. |
| Video Editing | User's media/broadcast work provides adjacent production context. | Editing software and workflow, audio cleanup, color grading, multicamera synchronization, motion graphics, sound design, export QA, turnaround capacity and especially the $2,400/month package's uncapped source footage and deliverables. |
| Streaming Setup | User has operational IT/streaming experience at Shalom FM, with OBS/Wirecast, ATEM, camera, Restream and network/broadcast equipment context. | Which configurations can be installed and supported independently; remote vs on-site limits; multi-camera/audio routing; client equipment prerequisites; failover, testing, documentation and post-setup support. |
| Tech Support | User works in technical/IT support context and has experience with broadcast/network/computer systems. | Supported device/OS scope, diagnostics process, safe remote access, repair boundaries, data handling, escalation, service-level expectations and whether each promised report/follow-up can be completed consistently. |
| Maurinex Media Management | User has real broadcast/streaming operations and media workflow context. | End-to-end content planning, live supervision, editing, thumbnails/graphics, short-form volume, scheduling/publishing, platform analytics, account permissions, staffing, weekly capacity and any 24/7 response promise. |

**Source qualification:** Portfolio/service claims are read from repository code; user experience/equipment references are from prior conversations. The evidence above identifies what is worth testing; it does not certify any service as ready.

### High-risk package promises to test explicitly

1. Web & Identity Full Platform ($150/month): authentication/accounts, dynamic content/data storage, product store/payment processing, automated DMs across platforms, site management and brand/technical handoff.
2. Video Editing Premium ($2,400/month): uncapped source footage, 10–30 minute outputs, multi-camera synchronization, bespoke motion graphics, cinematic sound design/SFX, multi-format exports and three revision rounds.
3. Maurinex Media Management Advanced ($2.5k+/month): uncapped weekly streams, remote/on-set production, advanced routing, complete post-stream edits, infinite short-form cuts, 24/7 priority support and automated publishing.
4. Streaming Setup Full Broadcast ($75/day): multi-creator infrastructure, MaurAIR integration/license, live management and credential vault handoff.
5. Tech Support Full System Checkup (from $50): hardware assessment, OS/driver updates, cleanup, optimization, written report and remote follow-up.

The words **uncapped**, **infinite**, **24/7**, **full**, **automated**, and **payment processing** create especially strong obligations and must be removed, limited or substantiated if they do not match actual capacity.

### Required evidence before marking any offer Ready

For every advertised package, record:
- Exact deliverables and explicit exclusions.
- Founder skill demonstrated by a real completed example or repeatable test.
- Required hardware, software, subscriptions, credentials and client-provided assets.
- Step-by-step delivery workflow and quality checks.
- Realistic time per job/month and maximum concurrent clients.
- Third-party/collaborator dependencies and contingency plan.
- Support, revisions, maintenance and handover obligations.
- A clear acceptance test showing the promised outcome was achieved.

### Next audit step

Build a deliverable-level capability matrix from the exact public package copy. Mark each claim as demonstrated, conditional, unverified or not ready, then ask the owner only for evidence or missing operational facts that cannot be established from the repository. Do not alter advertised copy or pricing until the audit identifies the gap and the owner authorizes a change.
