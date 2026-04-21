# DevOps Interview Guide — Video Notes

> Source: *2025 DevOps, SRE, Cloud Engineer Interview Questions: Ace Your Interview with This Guide* (YouTube)
> Speaker: Moss — DevOps Engineer with ~8 years experience
> Target level: Intermediate / Experienced DevOps Engineers

---

## Key Insight: Role Titles Vary by Company

The "DevOps Engineer" role goes by different names at large companies:

| Company | Title |
|---------|-------|
| Meta | Production Engineer |
| Google | Developer Productivity Software Engineer |
| AWS / Amazon | System Development Engineer |

Always search for these alternative titles when job hunting.

---

## Interview Pipeline

```
Recruiter Pre-Screen → Online Assessment (optional) → Hiring Manager Interview
```

1. **Recruiter Pre-Screen Call** — Experience, job expectations, salary expectations. If you pass, your info goes to the hiring manager.
2. **Online Assessment** (sometimes before hiring manager review) — Coding challenge OR general DevOps knowledge questions.
3. **Interview** — Structure varies by company size:
   - **Big companies** (Meta, Amazon, Google): ~5 sessions, up to 6 hours total
   - **Smaller companies**: 1–2 sessions, 1–2 hours total

---

## Three Interview Sections

### 1. STAR Behavioural Questions

> See also: [[interviews/behavioural]]

- Questions are either **hypothetical** ("What would you do if...") or **experience-based** ("Tell me about a time when...")
- Amazon specifically uses the "Tell me about a time..." format

**Preparation Advice:**
- Prepare real examples from past experience for common STAR questions *before* the interview
- Always focus on **your** actions — avoid saying "we" or "the team did"
- Every example should end with **measurable results** (e.g., "build times reduced by 20%")
- Prepare examples with **negative outcomes** too — interviewers will ask "Tell me about a time you failed"
  - Follow up with: what did you learn? What would you do differently?

### 2. Coding Challenges

**Two formats:**
1. **LeetCode-style** — Most common, especially at larger companies
2. **Project-style** — Complete unfinished code or implement a feature/system (open-ended, less common)

**LeetCode Categories to Study for DevOps Roles:**
- Hash Tables (most common)
- Arrays & Strings
- Stacks & Queues
- Sorting & Searching
- Trees (basic)

**Difficulty level:** Easy and Medium only — hard questions are extremely rare in DevOps interviews.

**Study Resources:**
- LeetCode (filter by category, sort by difficulty)
- [Grind 75](https://www.techinterviewhandbook.org/grind75) — Helps narrow questions by topic, difficulty, and schedule

**Coding Challenge Tips:**
1. **Talk through your solution** — Don't code in silence. The interviewer can't read your thoughts and may redirect you if you're going off track
2. **Check in with your interviewer frequently** — Validate your approach before diving into code
3. **Start coding quickly** — Even a sub-optimal approach. Get a working solution first, then optimise. The interviewer will ask "Can you optimise this?" anyway
4. **Practice daily** — 1–2 problems per day. Don't cram or memorise solutions
5. **Look for patterns** — Problems overlap across categories. Recognising the pattern is more valuable than memorising specific solutions
6. **Remember: coding challenges also test collaboration** — How you communicate and work with others matters as much as solving the problem

### 3. Experience-Based DevOps Questions

Questions are specific to the role and job description. Expect questions on:

- **Linux administration & troubleshooting** — Scenario-based, progressive error troubleshooting
- **Specific tools:** Kubernetes, Docker, Terraform, Ansible, Jenkins, GitLab
- **Higher-level concepts:** GitOps, CI/CD pipeline design
- **Networking troubleshooting** — DNS, storage errors, server-client communication errors

The format is often **exploratory troubleshooting**: you fix one error, they introduce another, testing the depth and breadth of your knowledge.

---

## Overall Advice Summary

1. Study **easy and medium** LeetCode problems in the categories listed above
2. Prepare **STAR examples** with measurable results (positive AND negative outcomes)
3. Study the **specific tools and technologies** mentioned in the job description
4. **Keep applying and interviewing** — Every interview builds experience for the next one
5. **Prepare questions for the interviewer** — Things that matter to you:
   - On-call schedule (24/7? Business hours? Weekends?)
   - Team structure and growth opportunities
   - Any aspects that might make you hesitant to accept an offer

---

## Most Common Technologies in DevOps Interviews (2025)

| Technology | Priority |
|-----------|----------|
| Docker | Must-know |
| Kubernetes | Must-know |
| Linux | Must-know |
| AWS | Must-know |
| Azure | Must-know |
| Python | Must-know |
| Terraform | Must-know |

**Assumed baseline knowledge** (not listed but expected): Git, GitHub/GitLab/Bitbucket, Jenkins/Travis CI, basic networking.

---

## Action Items

- [ ] Study LeetCode hash table problems (easy + medium) — see [[interviews/technical]]
- [ ] Prepare 5+ STAR examples with measurable results — see [[interviews/behavioural]]
- [ ] Prepare examples with negative outcomes + lessons learned
- [ ] Bookmark [Grind 75](https://www.techinterviewhandbook.org/grind75) and create a study schedule
- [ ] Prepare 3–5 questions to ask interviewers (on-call, team structure, growth)
- [ ] Practice talking through code solutions out loud
