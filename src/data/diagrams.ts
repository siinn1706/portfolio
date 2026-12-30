import type icons from "./icons.json"
import { to } from "../lib/paths"

export interface Step {
    icon: keyof typeof icons
    label: string
    detail: string
}

export const research: { title: string; summary: string; steps: Step[]; footnote: string; href?: string }[] = [
    {
        title: "LLM-based Root-Cause Analysis for Kubernetes Microservices",
        summary:
            "An AIOps pipeline ingesting microservice metrics, logs, and traces to rank suspicious services, retrieve historical incidents and runbooks with hybrid RAG, and propose root-cause explanations and fixes with open-weight LLMs.",
        steps: [
            { icon: "pulse", label: "Telemetry", detail: "Metrics · Logs · Traces" },
            { icon: "network", label: "Service Ranker", detail: "Candidate scoring" },
            { icon: "database", label: "Hybrid RAG", detail: "BM25 + Embeddings" },
            { icon: "brain", label: "Open-Weight LLM", detail: "Fault · Why · Fix" },
        ],
        footnote: "Docker API · Kubernetes + chaos injection · DVC · MLflow · GitHub Actions",
        href: to("/work/kubernetes-rca"),
    },
    {
        title: "LLM Agents for Automated Penetration Testing",
        summary:
            "Multi-agent security testing architecture (reconnaissance, planning, execution) running local open-weight LLMs through Ollama against vulnerable targets in Docker across a VMware lab and a remote GPU server managed over SSH and Tailscale.",
        steps: [
            { icon: "globe", label: "Recon Agent", detail: "Target enumeration" },
            { icon: "brain", label: "Planning Agent", detail: "Attack-path steps" },
            { icon: "terminal", label: "Execution Agent", detail: "Tool verification" },
            { icon: "cube", label: "Docker Targets", detail: "VMware & GPU lab" },
        ],
        footnote: "Python · LangChain · Local Ollama LLMs · VMware lab & remote GPU (SSH / Tailscale)",
    },
]

export interface Architecture {
    steps: Step[]
    code: { title: string; lines: string }
    footnote: string
}

/** Technical proof shown on a case study, keyed by project slug. */
export const architectures: Record<string, Architecture> = {
    "kubernetes-rca": {
        steps: [
            { icon: "pulse", label: "Telemetry", detail: "Metrics, logs & traces ingested from Kubernetes pods." },
            { icon: "network", label: "Service Ranker", detail: "Scores candidate faulty microservices along call paths." },
            { icon: "database", label: "Hybrid RAG", detail: "BM25 lexical + dense vector retrieval over runbooks." },
            { icon: "brain", label: "Open-Weight LLM", detail: "Dockerized API explains fault, cause & remediation." },
        ],
        code: {
            title: "Python · Hybrid RAG & MLflow inference",
            lines: `# End-to-end Kubernetes RCA inference & experiment tracking
candidates = rank_suspicious_services(metrics, logs, traces)
context = hybrid_retrieve(query=candidates[0], bm25=idx, dense=emb, k=5)
with mlflow.start_run(run_name="hybrid-rag-rca"):
    mlflow.log_params({"retriever": "bm25+dense", "top_k": 5})
    diagnosis = serve_llm_api(candidates[:3], context)
    return diagnosis.faulty_service, diagnosis.explanation, diagnosis.fix`,
        },
        footnote: "Docker API · Kubernetes + chaos injection · Kaggle GPU · DVC · MLflow · GitHub Actions",
    },
    "aws-cloud-labs": {
        steps: [
            { icon: "terminal", label: "AWS CLI Scripts", detail: "Repeatable Bash provisioning & teardown of VPC/EC2." },
            { icon: "shield-check", label: "Bastion Boundary", detail: "Public jump host + scoped Security Groups to private subnets." },
            { icon: "lock", label: "rsyslog mTLS", detail: "Mutual-TLS encrypted log shipping over TCP 6514." },
            { icon: "cloud-check", label: "Ubuntu CIS 28/28", detail: "Automated hardening audit & remediation with CSV reports." },
        ],
        code: {
            title: "Bash · VPC provisioning, mTLS rsyslog & CIS 28/28",
            lines: `# Scripted VPC/Bastion provisioning, mTLS rsyslog & Ubuntu CIS hardening
./scripts/provision-vpc-bastion.sh --region ap-southeast-1 --env lab
# Private EC2 -> Central Collector over mutual-TLS (gtls, TCP 6514)
rsyslogd -N1 && systemctl reload rsyslog
# Automated CIS Benchmark audit & remediation (28/28 controls passed)
sudo ./cis-ubuntu-2404.sh --remediate --report-csv out/cis-report.csv`,
        },
        footnote: "AWS EC2 · VPC · AWS CLI · Bash · rsyslog (mTLS TCP 6514) · Ubuntu CIS 28/28 controls passed",
    },
}
