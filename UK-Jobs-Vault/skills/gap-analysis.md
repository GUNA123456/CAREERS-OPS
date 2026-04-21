# Skills Gap Analysis

> My current skills vs what UK Cloud/DevOps employers typically require.
> Use this to prioritise learning and project work.

---

## Strong Areas (Keep Sharp)

These are your competitive advantages. Mention them in every application.

| Skill | Your Level | Why It's Strong |
|-------|-----------|----------------|
| AWS | Advanced | 1 year production at Zomato + SA Associate certified — most graduates only have tutorial-level AWS |
| Kubernetes | Advanced | Production at Zomato, AKS deployments, eBPF observability, custom scheduling |
| Docker | Advanced | Production containerisation at Zomato, multi-stage builds, compose |
| Terraform | Strong | Built IaC templates at Zomato provisioning AWS resources across environments |
| Jenkins / GitLab CI | Strong | Real production CI/CD pipeline automation at Zomato |
| Azure | Strong | Primary platform for MSc projects (AKS, Cosmos DB) |
| CloudWatch / ELK Stack | Strong | Production monitoring and logging at Zomato |
| Python / Bash | Strong | Automation scripts saving 40+ hrs/month at Zomato |
| Java / Spring Boot | Strong | Microservices and REST APIs — Student Events API |
| eBPF | Specialist | Rare skill at graduate level — strong differentiator for SRE/platform roles |
| Git workflows | Strong | Clean history, branching, code review practices |

---

## Gaps to Close (High Priority)

Remaining gaps after Zomato experience. These are smaller but still worth addressing.

| Skill | Gap Size | Why It Matters | How to Close | Time Needed |
|-------|---------|---------------|-------------|-------------|
| **GitHub Actions** | Medium | Many teams use GH Actions alongside Jenkins/GitLab CI. Default for open-source and startups. | Add a `.github/workflows` pipeline to 2–3 of your project repos | 1 weekend |
| **ArgoCD / GitOps (deeper)** | Medium | You have Argo CD listed — deepen hands-on. Growing fast in K8s environments. | Build a full GitOps workflow: Git repo → ArgoCD → K8s auto-sync | 1 weekend |
| **Go** | Medium | Language of K8s, Terraform, Docker. Important for SRE/platform engineer roles. | Complete "A Tour of Go", write a small CLI tool or K8s operator | 2–3 weeks |
| **Ansible** | Medium | ~30% of UK JDs. Configuration management complements Terraform. | Write playbooks that configure VMs, integrate with Terraform | 1 week |

---

## Quick Wins (High Impact, Low Effort)

These can be done in a day or a weekend and immediately strengthen your CV.

| Quick Win | Effort | Impact |
|-----------|--------|--------|
| Add GitHub Actions CI to all project repos | 1 day | Shows CI/CD breadth beyond Jenkins/GitLab CI |
| Add Prometheus + Grafana to eBPF project | 1 weekend | Completes the observability story (you already have CloudWatch/ELK) |
| Write a LinkedIn post about Zomato DevOps learnings | 2 hours | Real production stories get attention from recruiters |
| Add architecture diagrams to all GitHub READMEs | 1 day | Makes projects interview-ready |
| Start LeetCode practice (easy/medium, hash tables) | Ongoing | See [[interviews/devops-interview-guide-video]] for categories |

---

## Secondary Gaps (Address After Priorities)

These are good to have but won't block most applications.

| Skill | Gap Size | When to Address |
|-------|---------|----------------|
| Service mesh (Istio/Linkerd) | Small | Advanced K8s — only if targeting SRE specifically |
| GCP | Small | Only if applying to Google — Month 3 |
| OpenTelemetry | Small | Emerging observability standard — quick to learn |
| Datadog / New Relic | Small | Commercial APM awareness — learn if specific role requires it |

---

## Summary View

```
STRONG █████████████████████████ 75%
MEDIUM ██████░░░░░░░░░░░░░░░░░░░ 18%
GAP    ██░░░░░░░░░░░░░░░░░░░░░░░  7%
```

**Bottom line:** With Zomato production experience + AWS certs + Terraform + multi-cloud, your profile is significantly stronger than most graduates. Remaining gaps are secondary (Go, Ansible, GCP). Focus now on applying aggressively and polishing your GitHub portfolio.
