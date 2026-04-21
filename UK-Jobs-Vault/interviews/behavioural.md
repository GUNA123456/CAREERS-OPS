# Top 10 Behavioural Interview Questions

> For UK Cloud/DevOps graduate roles — with STAR answer templates based on your background.
> Practice each answer aloud until you can deliver it in under 2 minutes.
> See also: [[interviews/devops-interview-guide-video]] for STAR strategy from an experienced interviewer.

### STAR Tips from Video Guide
- **Always use "I", not "we"** — Focus on your specific actions and contributions
- **End every answer with measurable results** — e.g., "build times reduced by 20%", "positive feedback increased"
- **Prepare negative-outcome examples** — Interviewers will ask about failures. Follow up with what you learned and what you'd do differently
- **Amazon specifically** uses "Tell me about a time when..." format
- **Other companies** may use hypothetical: "What would you do if..."

---

### 1. Tell me about a time you solved a complex technical problem.

**STAR Answer:**

- **Situation:** During my MSc, I was building an eBPF-based network observability tool for Kubernetes clusters. The eBPF probes were causing kernel panics on certain node configurations.
- **Task:** I needed to identify why specific kernel versions were incompatible and find a solution that worked across our test cluster's heterogeneous nodes.
- **Action:** I systematically tested across kernel versions, read kernel source code for the relevant subsystem, and discovered that certain BPF helper functions were unavailable on older kernels. I implemented a feature-detection layer that checked kernel capabilities at load time and gracefully degraded functionality.
- **Result:** The tool became stable across all kernel versions in our cluster. This approach was incorporated into the project architecture and I documented it for future students.

**Tips:** Emphasise your debugging methodology. Interviewers want to see systematic thinking, not just the fix.

---

### 2. Describe a time you worked effectively in a team.

**STAR Answer:**

- **Situation:** My MSc microservices failure prediction project involved a team of four students, each responsible for different system components.
- **Task:** I was responsible for the Kubernetes deployment and monitoring layer, but we needed tight integration with the ML prediction module and the fault injection framework.
- **Action:** I set up a shared Gitea repository with branch protection rules, created integration tests that ran in Jenkins, and scheduled weekly sync meetings where we demo'd progress. When the ML team's model needed different metrics than I was collecting, I redesigned the metrics pipeline to be configurable.
- **Result:** We delivered on time with all components integrated. The professor highlighted our CI/CD workflow as an example for future cohorts.

**Tips:** Show you adapted to others' needs, not just did your own part.

---

### 3. Tell me about a time you had to learn something quickly.

**STAR Answer:**

- **Situation:** My carbon-aware Kubernetes scheduling project required understanding the Kubernetes scheduler framework, which I had never worked with at the source code level.
- **Task:** I had three weeks to understand the scheduler plugin interface and implement a custom plugin that factored in carbon intensity data.
- **Action:** I read the Kubernetes scheduler source code, studied existing scheduler plugins, built a minimal plugin first, then iteratively added carbon-awareness logic. I documented my learning process in a blog-style write-up.
- **Result:** The custom scheduler plugin worked within the deadline and became the centrepiece of my project demonstration. The write-up helped two other students starting similar projects.

**Tips:** Emphasise your learning strategy (read source code, build minimal version first, iterate) — this is what employers want to see.

---

### 4. Describe a situation where something went wrong. How did you handle it?

**STAR Answer:**

- **Situation:** During a Jenkins pipeline migration for one of my MSc projects, I accidentally pushed a configuration change that broke the build for the entire team's shared environment.
- **Task:** The team couldn't push or test code while the pipeline was broken, and we had a submission deadline approaching.
- **Action:** I immediately communicated the issue to the team, reverted the change using Git, and then carefully applied the migration in a feature branch. I added a pipeline validation step that runs `jenkinsfile lint` before merging pipeline changes to main.
- **Result:** The environment was restored within 30 minutes. The validation step I added prevented similar issues for the rest of the project. I learned to always test infrastructure changes in isolation first.

**Tips:** Own the mistake, show the fix, and highlight the preventive measure you put in place.

---

### 5. How do you prioritise when you have multiple deadlines?

**STAR Answer:**

- **Situation:** In my final MSc semester, I had three project deliverables due within the same two-week window, plus AZ-900 study.
- **Task:** I needed to deliver quality work on all three without burning out or missing deadlines.
- **Action:** I created a priority matrix based on deadline urgency and grade weighting. I broke each project into daily tasks, allocated morning focus blocks for the highest-priority item, and used time-boxing to prevent any single project from consuming all my energy. I deferred AZ-900 study to post-deadline.
- **Result:** All three projects were submitted on time. Two received distinction-level marks. The structured approach meant I never had to pull an all-nighter.

**Tips:** Show your system (priority matrix, time-boxing), not just "I worked hard."

---

### 6. Tell me about a time you disagreed with a team member. How did you resolve it?

**STAR Answer:**

- **Situation:** On the microservices project, a teammate wanted to deploy all services as a single Docker Compose stack, while I advocated for Kubernetes with individual deployments for each service.
- **Task:** We needed to agree on a deployment strategy that the whole team could work with and that met the project's scalability requirements.
- **Action:** I proposed we evaluate both approaches against our project criteria. I set up a comparison document listing complexity, scalability, fault isolation, and learning value. We discussed it as a team and agreed that Kubernetes, while more complex initially, better aligned with the project's goals and our learning objectives.
- **Result:** The team adopted Kubernetes. The teammate who initially disagreed later said the experience was one of the most valuable parts of the project. We all learned K8s together.

**Tips:** Show you used evidence rather than opinion to resolve the disagreement.

---

### 7. What motivates you to work in Cloud/DevOps?

**STAR Answer:**

- **Situation:** I came from a software development background and initially saw infrastructure as "the boring part."
- **Task:** During my MSc, I needed to deploy my first microservices project and was forced to learn Docker and Kubernetes.
- **Action:** Once I saw how container orchestration, CI/CD pipelines, and observability tools could make software more reliable, I was hooked. I chose elective modules focused on cloud computing, built eBPF tools to understand networking at the kernel level, and started exploring sustainability in cloud — an area I'm now genuinely passionate about.
- **Result:** I've now completed three substantial cloud infrastructure projects and chosen to pursue Cloud/DevOps as my career. My carbon-aware scheduling work combines my technical interest with sustainability values.

**Tips:** Be genuine. Show a journey from curiosity to commitment.

---

### 8. Describe a project you're most proud of.

**STAR Answer:**

- **Situation:** My eBPF network observability project for Kubernetes.
- **Task:** I set out to build a tool that could provide deep network visibility into a Kubernetes cluster without modifying application code — something that most observability tools require.
- **Action:** I wrote custom eBPF programs that attached to kernel network hooks, collected packet-level metrics, correlated them with Kubernetes pod metadata, and visualised the results. I had to learn kernel-level programming, BPF bytecode verification, and Kubernetes internals.
- **Result:** The tool provided network visibility that would typically require a commercial product like Datadog or Cilium Hubble. My supervisor recommended it as a reference project. It's the project I discuss most in interviews because it shows depth — from kernel to dashboard.

**Tips:** Pick a project that shows depth, not breadth. Interviewers want to see mastery.

---

### 9. How do you stay current with technology?

**STAR Answer:**

- **Situation:** Cloud and DevOps tooling evolves rapidly — what's best practice today may be obsolete in two years.
- **Task:** I need to stay current without drowning in information.
- **Action:** I follow specific sources: the CNCF blog for Kubernetes ecosystem updates, Hacker News for broader tech trends, and specific engineers on LinkedIn (Kelsey Hightower, Liz Rice for eBPF). I dedicate Friday afternoons to reading one technical blog post in depth and trying something new in a sandbox cluster. I also attend KubeCon talks via YouTube.
- **Result:** This habit led me to eBPF before it became mainstream, and to carbon-aware computing before most graduates had heard of it. Both became differentiating projects.

**Tips:** Name specific sources and show how your learning led to action.

---

### 10. Where do you see yourself in 3–5 years?

**STAR Answer:**

- **Situation:** I'm entering the field with a strong academic foundation and project portfolio, but I know professional experience will teach me things no course can.
- **Task:** I want to grow from a capable graduate into a senior engineer who can design and own production systems.
- **Action:** In years 1–2, I want to go deep on production operations: on-call, incident response, building and maintaining pipelines at scale. By year 3, I'd like to be the person junior engineers come to for Kubernetes or CI/CD guidance. By year 5, I want to be architecting cloud platforms or leading a small infrastructure team.
- **Result:** My project work — eBPF, carbon-aware scheduling, failure prediction — shows I'm already thinking at a systems level. I want a role where I can apply that thinking to real production challenges.

**Tips:** Be specific about growth stages. Avoid vague answers like "I want to be a senior engineer."
