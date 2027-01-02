import aws from "../assets/logos/aws.svg"
import healthos from "../assets/logos/healthos.webp"
import n3t from "../assets/logos/n3t.svg"
import rootCause from "../assets/logos/root-cause.svg"
import sevie from "../assets/logos/sevie.svg"
import uit from "../assets/logos/uit.png"
import type { Shape } from "../scripts/engraving-shapes"

export interface Logo {
    image: { src: string; width: number; height: number }
    /** Alternative text. */
    label: string
    /** Colour of the ring around the logo. */
    colour: string
}

export interface Milestone {
    name: string
    /** Takes the place of the name while the milestone is open. */
    activeName?: string
    period: string
    /** Shown as a medal on the chart. */
    logo?: Logo
    /** Engraved object shown above the heading. */
    shape: Shape
    heading: string
    eyebrow: string
    summary: string
    progression: string
    footer: string
}

export const milestones: Milestone[] = [
    {
        name: "UIT, VNU-HCM",
        period: "2024 – 2028",
        shape: "armillary",
        logo: { image: uit, label: "Logo of the University of Information Technology", colour: "#4b63b7" },
        heading: "University of Information Technology, VNU-HCM",
        eyebrow: "Bachelor of Computer Networks and Data Communications",
        summary:
            "Bachelor of Computer Networks and Data Communications at the University of Information Technology, VNU-HCM (Sep 2024 – Expected 2028). Following where requests go, where they break, and how systems recover led me from computer networks to cloud infrastructure, AIOps, and MLOps.",
        progression: "Networking → Systems → Cloud → DevOps → AIOps / MLOps",
        footer: "Ho Chi Minh City · Sep 2024 – Expected 2028",
    },
    {
        name: "Kubernetes RCA",
        activeName: "LLM Root-Cause Analysis",
        period: "2026",
        shape: "telescope",
        logo: { image: rootCause, label: "An atom under a magnifying glass", colour: "#a9502a" },
        heading: "LLM-based Root-Cause Analysis for Kubernetes Microservices",
        eyebrow: "Research · AIOps & MLOps pipeline",
        summary:
            "Ingests microservice metrics, logs, and traces to rank suspicious services, retrieve historical runbooks via hybrid BM25 + embeddings RAG, and explain root causes with a Dockerized open-weight LLM API.",
        progression: "Python · RAG · Open-weight LLMs · Kubernetes · DVC · MLflow · GitHub Actions",
        footer: "Research project · 2026 · In progress",
    },
    {
        name: "SeVIE",
        activeName: "LLM Pentest Agents",
        period: "2026",
        shape: "probe",
        logo: { image: sevie, label: "SeVIE: a shield inside a laboratory flask", colour: "#71408f" },
        heading: "SeVIE: LLM Agents for Automated Penetration Testing",
        eyebrow: "Research · Multi-agent security",
        summary:
            "Multi-agent security testing architecture (reconnaissance, planning, execution) running local open-weight LLMs through Ollama against vulnerable Docker targets across a VMware lab and remote GPU server.",
        progression: "Python · LangChain · Ollama · Docker · VMware · SSH · Tailscale",
        footer: "Research project · 2026 · In progress",
    },
    {
        name: "HealthOS",
        period: "2026",
        shape: "heart",
        logo: { image: healthos, label: "HealthOS app icon", colour: "#128a7c" },
        heading: "HealthOS: Virtual Personal Doctor Platform",
        eyebrow: "End-to-end developer · Frontend, backend, infra & AI",
        summary:
            "Full-stack personal health platform deployed with Docker Compose and trialed by UIT students: Next.js BFF, FastAPI core, Redis/Celery YOLO meal-photo AI, and native Android in Kotlin & Jetpack Compose.",
        progression: "Next.js · FastAPI · PostgreSQL · Redis · Celery · MinIO · YOLO · Kotlin",
        footer: "Feb – Dec 2026 · Deployed for UIT student testers",
    },
    {
        name: "AWS Cloud Labs",
        period: "2026",
        shape: "cloud",
        logo: { image: aws, label: "Logo of Amazon Web Services", colour: "#252f3e" },
        heading: "AWS Cloud Labs",
        eyebrow: "Cloud & Linux infrastructure",
        summary:
            "Scripted AWS CLI provisioning for multi-tier EC2/VPC topologies, bastion-gated private subnets, rsyslog mutual-TLS forwarding, and automated Ubuntu CIS Benchmark hardening reaching 28/28 controls passed.",
        progression: "AWS EC2 · VPC · AWS CLI · Bash · rsyslog (mTLS) · Ubuntu CIS 28/28",
        footer: "Individual & team labs · 2026",
    },
    {
        name: "N3T",
        period: "2025 – 2026",
        shape: "crates",
        logo: { image: n3t, label: "N3T logo", colour: "#1b6fae" },
        heading: "N3T: Warehouse Management System",
        eyebrow: "Full-stack developer",
        summary:
            "Cross-platform desktop inventory system built with React, Tauri, and FastAPI featuring transactional FIFO cost-of-goods reports, real-time WebSocket stock sync, and JWT, email OTP, and passkey authentication.",
        progression: "React · Tauri · TypeScript · FastAPI · SQLite · WebSocket",
        footer: "Oct 2025 – Mar 2026 · 4-person team",
    },
]
