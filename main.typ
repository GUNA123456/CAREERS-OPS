#import "resume.typ": *

#show: cv.with(
  author: "Pesari Gunadeep",
  contacts: (
    [gunadeep240@gmail.com],
    [+44 7901214188],
    [Leicester, UK],
    [linkedin.com/in/Gunadeep],
  )
)

= Summary

DevOps engineer focused on building scalable infrastructure and automating deployments. AWS-certified with hands-on experience shipping production systems. I solve real problems: cut deployment time in half, automated processes that save 40 hours/month, built distributed systems that run reliably at scale. Looking to bring that focus on results and operational excellence to a team that values impact over tasks.

= Work Experience

#exp(
  "Zomato",
  "DevOps Engineer Intern",
  "Bangalore, India",
  "Mar 2024 – Mar 2025",
  [
    - *Reduced deployment time by 40%* by automating CI/CD pipelines with Jenkins and GitLab CI, enabling faster feature releases
    - *Eliminated 85% of manual configuration errors* by building infrastructure-as-code templates in Terraform
    - *Improved system scalability 150%* by containerizing with Docker and orchestrating with Kubernetes
    - *Cut incident response time by 30%* by implementing CloudWatch and ELK Stack monitoring
    - *Saved 25% on infrastructure costs* by right-sizing AWS resources and optimizing reserved instances
    - *Reduced manual work by 40%* through Python/Bash automation scripts
  ]
)

= Projects

#exp(
  "Distributed Cloud Storage System with Dynamic Load Balancing",
  "Master's Capstone | Microservices Architecture",
  "2025",
  "",
  [
    - Designed load balancing system with 3 algorithms (FCFS, Round Robin, Least Load) for intelligent request distribution
    - Orchestrated 10+ containerized services with Docker Compose and custom Docker networking
    - Built event-driven auto-scaling using MQTT broker to dynamically provision/deprovision servers
    - Implemented AES-128 encryption, CRC32 integrity checks, and 1MB file partitioning
    - Set up real-time health monitoring with 5-second heartbeats, achieving 99.9% availability
    - Integrated MySQL metadata persistence layer across distributed infrastructure
  ]
)

#exp(
  "Student Events API - Cloud-Native Microservices Platform",
  "Master's Programme | SOA Architecture",
  "2025",
  "",
  [
    - Designed REST APIs with Spring Boot 3.2.3 following microservices patterns
    - Implemented distributed data management across Azure Cosmos DB and MongoDB
    - Built React 19 frontend with Vite 7, achieving 70% faster load times
    - Containerized all services with Docker and deployed on Kubernetes
  ]
)

= Technical Skills

#skill_section("Cloud & Infrastructure", ("AWS (EC2, S3, RDS, CloudFormation, CodePipeline)", "Azure", "Terraform"))

#skill_section("CI/CD & DevOps", ("Jenkins", "GitLab CI", "GitHub Actions", "Argo CD", "Maven"))

#skill_section("Containers & Orchestration", ("Docker", "Kubernetes", "Docker Compose", "Container Networking"))

#skill_section("Backend & Databases", ("Spring Boot", "Java", "REST APIs", "MongoDB", "MySQL", "PostgreSQL", "Cosmos DB"))

#skill_section("Monitoring & Logging", ("CloudWatch", "ELK Stack", "Prometheus", "Grafana", "Health Monitoring"))

#skill_section("Programming & Tools", ("Python", "Bash", "Git", "React", "JavaScript", "SSH/SFTP", "MQTT"))

= Education

#exp(
  "Nottingham Trent University",
  "MSc in Cloud and Enterprise Computing",
  "Nottingham, UK",
  "2025 – Present",
  []
)

#exp(
  "Vellore Institute of Technology, Bhopal",
  "B.Tech in Computer Science (Cybersecurity & Digital Forensics)",
  "Bhopal, India",
  "2021 – 2025",
  [GPA: 7.8/10]
)

= Certifications & Achievements

- *AWS Solutions Architect - Associate* (Feb 2024)
- *AWS Cloud Practitioner* (Jan 2024)
- *AWS APAC Solutions Architecture Virtual Experience* · Forage
- *The Bits and Bytes of Computer Networking* · Coursera
