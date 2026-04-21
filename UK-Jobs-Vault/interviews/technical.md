# Top 30 Technical Interview Questions

> For UK Cloud/DevOps roles — with model answers calibrated to your skill level.
> Practice explaining each answer aloud in under 2 minutes.
> See also: [[interviews/devops-interview-guide-video]] for interview strategy and coding challenge tips.

---

## Cloud Fundamentals (1–8)

### 1. What is the difference between IaaS, PaaS, and SaaS?

**Answer:** IaaS gives you virtual machines and networking — you manage everything from the OS up (e.g., Azure VMs, AWS EC2). PaaS gives you a platform where you deploy code and the provider manages the runtime (e.g., Azure App Service, Heroku). SaaS is a finished product you use over the internet (e.g., Gmail, Slack). In my MSc work, I used IaaS (Azure VMs for K8s nodes) and PaaS (Azure App Service for quick API hosting). The choice depends on how much control vs convenience you need.

### 2. What is a Virtual Private Cloud (VPC) and why does it matter?

**Answer:** A VPC is an isolated virtual network within a cloud provider where you define your own IP ranges, subnets, route tables, and gateways. It matters because it gives you network-level isolation for security. In Azure, the equivalent is a VNet. When I deployed AKS clusters, I configured VNets with subnet separation between the node pool and service endpoints to follow least-privilege networking.

### 3. Explain the Shared Responsibility Model.

**Answer:** The cloud provider secures the infrastructure (physical data centres, hypervisors, network fabric), while the customer is responsible for securing their workloads (OS patches, app configs, IAM policies, data encryption). The exact split depends on IaaS vs PaaS vs SaaS — the more managed the service, the less you're responsible for. Understanding this model is critical because many cloud security breaches happen in the customer's half.

### 4. What is auto-scaling and when would you use it?

**Answer:** Auto-scaling automatically adjusts the number of running instances based on demand metrics like CPU, memory, or request count. I'd use it for workloads with variable traffic — for example, a web API that gets 10x traffic during business hours. In Kubernetes, the Horizontal Pod Autoscaler (HPA) scales pods based on metrics, while the Cluster Autoscaler adds or removes nodes. I've configured HPA in my microservices projects.

### 5. How does a load balancer work?

**Answer:** A load balancer distributes incoming network traffic across multiple backend servers to prevent any single server from being overwhelmed. It can work at Layer 4 (TCP — based on IP and port) or Layer 7 (HTTP — based on URL path, headers, cookies). In Kubernetes, Services act as internal load balancers, and Ingress controllers handle external Layer 7 routing. I've used Nginx Ingress Controller in my AKS deployments.

### 6. What is Infrastructure as Code and why is it important?

**Answer:** IaC means defining your infrastructure (servers, networks, databases) as code files that can be version-controlled, reviewed, and automated. Terraform is the most common tool. It's important because it makes infrastructure reproducible (no snowflake servers), auditable (changes tracked in Git), and automatable (deploy via CI/CD). I haven't used Terraform in production yet, but it's my top learning priority because it appears in nearly every UK DevOps job description.

### 7. What are the benefits of multi-cloud?

**Answer:** Avoiding vendor lock-in, leveraging best-of-breed services from each provider, improving resilience (if one provider has an outage), and meeting compliance requirements (some data must stay in specific regions). The trade-off is complexity — you need engineers who understand multiple platforms. My MSc focused on Azure, but my federated learning project concept involves multi-cloud deployment across AWS, Azure, and GCP.

### 8. Explain the difference between block storage, object storage, and file storage.

**Answer:** Block storage (e.g., Azure Managed Disks, AWS EBS) provides raw storage volumes for VMs — fast, low-level access. Object storage (Azure Blob, S3) stores unstructured data as objects with metadata — scalable and cheap, ideal for backups and media. File storage (Azure Files, EFS) provides a shared filesystem accessible by multiple instances via NFS or SMB. I use block storage for my K8s persistent volumes and object storage for build artifacts.

---

## Kubernetes & Docker (9–16)

### 9. What is the difference between a Docker image and a container?

**Answer:** An image is a read-only template containing your application code, dependencies, and runtime configuration. A container is a running instance of that image — it adds a writable layer on top. You can run multiple containers from the same image. I build images using multi-stage Dockerfiles to keep the final image minimal (no build tools in production), and I tag images with Git commit hashes for traceability.

### 10. Explain the Kubernetes architecture.

**Answer:** The control plane runs the API server (all communication goes through it), etcd (distributed key-value store for cluster state), the scheduler (assigns pods to nodes), and controller managers (ensure desired state matches actual state). Worker nodes run kubelet (communicates with the API server), kube-proxy (handles networking rules), and the container runtime (e.g., containerd). I've worked directly with this architecture in my AKS deployments and understand how each component contributes to the system.

### 11. What is a Pod and why is it the smallest deployable unit?

**Answer:** A Pod is one or more containers that share the same network namespace (they share localhost), storage volumes, and lifecycle. It's the smallest unit because Kubernetes schedules pods, not individual containers. In practice, most pods contain one main container plus optional sidecars (e.g., a logging agent or eBPF probe). In my observability project, I used a DaemonSet to deploy eBPF probe pods on every node.

### 12. How does a Kubernetes Service work?

**Answer:** A Service provides a stable network endpoint (ClusterIP, NodePort, or LoadBalancer) for a set of pods selected by label. Since pods are ephemeral and get new IPs when restarted, Services abstract away that instability. ClusterIP is internal-only, NodePort exposes on every node's IP, and LoadBalancer provisions a cloud load balancer. I typically use ClusterIP for inter-service communication and Ingress for external access.

### 13. What is a DaemonSet and when would you use one?

**Answer:** A DaemonSet ensures that a copy of a specific pod runs on every node (or a subset of nodes). Use cases include log collectors (Fluentd), monitoring agents (Prometheus Node Exporter), and network plugins (Cilium). In my eBPF project, I used a DaemonSet to deploy the observability probe on every node so it could capture network traffic cluster-wide.

### 14. How do you handle secrets in Kubernetes?

**Answer:** Kubernetes Secrets store sensitive data (passwords, tokens, TLS certs) as base64-encoded objects. But base64 is encoding, not encryption, so you should enable encryption at rest in etcd and use RBAC to restrict access. For better security, integrate with an external secrets manager (Azure Key Vault, AWS Secrets Manager) using the CSI Secrets Store Driver. Never put secrets in ConfigMaps, environment variables in pod specs, or Git repos.

### 15. Explain the difference between a Deployment and a StatefulSet.

**Answer:** Deployments manage stateless applications — pods are interchangeable and can be scaled up/down freely. StatefulSets manage stateful applications — each pod gets a stable hostname (pod-0, pod-1), persistent storage that follows the pod, and ordered deployment/scaling. Use StatefulSets for databases (PostgreSQL, MongoDB) and message queues (Kafka). I use Deployments for my microservices and would use StatefulSets if running a database inside the cluster.

### 16. How do you troubleshoot a pod that won't start?

**Answer:** Systematic approach: (1) `kubectl describe pod` to check Events for scheduling failures, image pull errors, or resource limits. (2) `kubectl logs` for application errors — add `--previous` if the container crashed. (3) Check if the node has enough resources with `kubectl top nodes`. (4) For CrashLoopBackOff, the app is crashing repeatedly — check logs and run the image locally to debug. (5) For ImagePullBackOff, verify the image name, tag, and registry credentials. I follow this sequence every time and it resolves 90% of issues.

---

## CI/CD (17–21)

### 17. What is the difference between continuous integration, delivery, and deployment?

**Answer:** CI means every code change triggers an automated build and test cycle — catching bugs early. Continuous Delivery means code is always in a deployable state but requires manual approval to go to production. Continuous Deployment removes that manual gate — every passing change goes straight to production. My Jenkins pipelines implemented CI/CD with automated testing and a manual approval step before production deployment.

### 18. Describe a CI/CD pipeline you've built.

**Answer:** For my microservices project, I built a Jenkins pipeline with these stages: (1) Code checkout from Gitea, (2) Unit tests with JUnit for the Spring Boot services, (3) Docker image build with multi-stage Dockerfile, (4) Image push to a private registry, (5) Kubernetes deployment via kubectl apply, (6) Smoke tests against the deployed endpoint. The pipeline ran on every push to the main branch. I used Jenkinsfile for pipeline-as-code so the pipeline configuration was version-controlled alongside the application.

### 19. What is GitOps?

**Answer:** GitOps uses Git as the single source of truth for infrastructure and application configuration. A tool like ArgoCD watches a Git repo and automatically synchronises the Kubernetes cluster to match the declared state. If someone makes a manual change to the cluster, ArgoCD detects the drift and corrects it. Benefits include auditability (all changes go through Git PRs), rollback (revert a Git commit to roll back), and consistency. I haven't implemented GitOps yet, but it's on my learning path — it's increasingly common in UK DevOps teams.

### 20. How do you handle database migrations in a CI/CD pipeline?

**Answer:** Database migrations should be versioned (using tools like Flyway or Liquibase), backward-compatible (so the old app version still works during deployment), and run as a separate pipeline step before the application deployment. Never run destructive migrations (dropping columns) in the same release as the code change — use a two-phase approach. I haven't done this in production, but I've studied the pattern and understand why it matters for zero-downtime deployments.

### 21. What is a canary deployment?

**Answer:** A canary deployment routes a small percentage of traffic (e.g., 5%) to the new version while the rest continues hitting the old version. You monitor error rates and latency on the canary. If metrics are healthy, you gradually increase traffic. If something breaks, you route all traffic back to the old version. In Kubernetes, you can implement this with weighted Services or an Ingress controller like Nginx with traffic splitting annotations.

---

## Networking (22–24)

### 22. What happens when you type a URL into a browser?

**Answer:** (1) Browser checks its DNS cache, then queries the OS resolver, then recursive DNS servers to resolve the domain to an IP. (2) TCP three-way handshake (SYN, SYN-ACK, ACK) establishes a connection. (3) TLS handshake negotiates encryption. (4) HTTP GET request is sent. (5) Server processes the request and returns an HTTP response. (6) Browser renders the HTML, fetches additional resources (CSS, JS, images), and displays the page. For Cloud/DevOps, the key is understanding that issues can occur at any layer — DNS misconfiguration, certificate expiry, network routing, or application errors.

### 23. Explain DNS and why it matters for cloud infrastructure.

**Answer:** DNS translates human-readable domain names to IP addresses. In cloud infrastructure, DNS is critical for service discovery (how does service A find service B?), load balancing (Route 53 or Azure DNS with weighted records), failover (health checks that reroute traffic), and multi-region deployments. In Kubernetes, CoreDNS provides cluster-internal DNS so pods can reach services by name. Misconfigured DNS is one of the most common causes of outages.

### 24. What is the difference between TCP and UDP?

**Answer:** TCP is connection-oriented with guaranteed delivery, ordering, and error checking — used for HTTP, SSH, and most application protocols. UDP is connectionless with no delivery guarantee — used for DNS queries, streaming, gaming, and MQTT (which I've worked with for IoT messaging). TCP has higher latency due to handshakes and acknowledgments. In my MQTT project, I used TCP underneath but the protocol is designed to work well over unreliable networks.

---

## Python & Java (25–27)

### 25. What is the difference between a list and a tuple in Python?

**Answer:** Lists are mutable (you can add, remove, modify elements) and use square brackets. Tuples are immutable (once created, they can't be changed) and use parentheses. Tuples are faster and use less memory, so use them for fixed collections. In my Python automation scripts, I use tuples for configuration constants and lists for data that changes during processing.

### 26. Explain dependency injection in Spring Boot.

**Answer:** Dependency injection means that instead of a class creating its own dependencies (e.g., `new DatabaseService()`), the framework provides them. In Spring Boot, you annotate a class with `@Service` or `@Component` and use `@Autowired` or constructor injection to receive dependencies. This makes code testable (you can inject mocks in tests), loosely coupled, and easier to maintain. My microservices used constructor injection throughout, which is the recommended approach.

### 27. How do you handle errors in a REST API?

**Answer:** Use appropriate HTTP status codes (400 for client errors, 500 for server errors), return consistent error response bodies (with error code, message, and timestamp), implement global exception handlers (in Spring Boot: `@ControllerAdvice`), log errors with enough context for debugging, and never expose internal details (stack traces, database queries) to the client. In my Spring Boot services, I created a custom error response format and a global exception handler that caught all unhandled exceptions.

---

## System Design (28–30)

### 28. Design a URL shortener.

**Answer:** Core components: (1) API service that accepts a long URL and returns a short code. (2) Hash function or base62 encoding of an auto-incrementing ID to generate the short code. (3) Database (key-value store like Redis for speed, with a persistent store like PostgreSQL for durability) to store the mapping. (4) Redirect service that looks up the short code and returns a 301/302 redirect. For scale: add caching (Redis), a load balancer, and consider read replicas since reads vastly outnumber writes. At cloud scale, I'd deploy this on Kubernetes with HPA, use Azure Cache for Redis, and put a CDN in front for popular short URLs.

### 29. How would you design a monitoring system for a microservices application?

**Answer:** Three pillars: Metrics (Prometheus scraping each service's /metrics endpoint, aggregated in Grafana dashboards), Logs (structured JSON logs shipped to Elasticsearch via Fluentd, queried in Kibana), and Traces (OpenTelemetry instrumentation showing request flow across services, visualised in Jaeger). Add alerting rules in Prometheus/Alertmanager for SLO breaches. My eBPF project adds a fourth dimension — kernel-level network observability that catches issues the application layer can't see. I'd deploy this on Kubernetes using Helm charts and a DaemonSet for the eBPF probes.

### 30. Design a CI/CD pipeline for a team of 20 developers.

**Answer:** Source: Git (GitHub/GitLab) with branch protection, PR reviews, and CODEOWNERS. CI: On every PR — lint, unit tests, integration tests, security scan (Trivy for containers, SAST for code), build Docker image, push to registry. CD: Merge to main triggers deployment to staging. After staging validation (automated smoke tests + manual QA), promote to production via canary deployment. Infrastructure: Pipeline runs on Kubernetes (Jenkins agents as pods or GitHub Actions self-hosted runners). GitOps with ArgoCD for Kubernetes deployments. Secrets managed via cloud KMS. The key for 20 developers is fast feedback — keep CI under 10 minutes and parallelize test stages.

---

## Coding Challenge Strategy

> From [[interviews/devops-interview-guide-video]] — advice from a DevOps engineer with 8 years of interview experience.

### LeetCode Categories for DevOps Roles
Focus on **easy and medium** difficulty in these categories:
- Hash Tables (most frequently tested)
- Arrays & Strings
- Stacks & Queues
- Sorting & Searching
- Trees (basic)

### During the Coding Challenge
1. **Talk through your solution** as you write — interviewers can redirect you if you go off track
2. **Check in frequently** — "Does this approach make sense?" validates your direction
3. **Code a working solution first**, even if sub-optimal — optimise after
4. **Don't spend too long thinking** before writing — get to work quickly
5. **It's also a collaboration test** — how you communicate matters as much as solving the problem

### Study Approach
- Practice 1–2 problems per day (don't cram)
- Focus on **recognising patterns**, not memorising solutions
- Use [Grind 75](https://www.techinterviewhandbook.org/grind75) to filter by topic, difficulty, and schedule
