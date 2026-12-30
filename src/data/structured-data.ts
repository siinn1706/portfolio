import { site } from "./site"

export const person = (url: string) => ({
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.fullName,
    alternateName: site.name,
    jobTitle: "AIOps / MLOps Intern",
    url,
    alumniOf: { "@type": "CollegeOrUniversity", name: "University of Information Technology, VNU-HCM" },
    address: { "@type": "PostalAddress", addressLocality: "Ho Chi Minh City", addressCountry: "VN" },
    knowsAbout: ["AIOps", "MLOps", "Kubernetes", "Docker", "AWS", "RAG", "LLMs", "MLflow", "DVC", "FastAPI", "Next.js", "Linux Security"],
    sameAs: [site.github, site.linkedin],
})

export const caseStudies = (url: string) => ({
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Engineering & Research Case Studies — ${site.fullName}`,
    author: { "@type": "Person", name: site.fullName, url },
})
