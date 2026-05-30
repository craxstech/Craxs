export interface Project {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  image: string;
  liveUrl?: string;
  githubUrl?: string;
  featured: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: number;
  status: 'unread' | 'read';
}

export interface SystemLog {
  id: string;
  timestamp: number;
  action: string;
  userEmail: string;
  details?: string;
}

export const DEFAULT_PROJECTS: Project[] = [
  {
    id: "proj-1",
    title: "Aura Spatial Engine",
    description: "An immersive, hardware-accelerated 3D WebGL ecosystem integrating real-time physical shaders and gravity field simulation bounds.",
    category: "3D & Interactive",
    tags: ["WebGL", "Three.js", "React Three Fiber", "GLSL Shaders"],
    image: "https://picsum.photos/seed/spatial/800/500",
    liveUrl: "https://example.com/spatial",
    githubUrl: "https://github.com/craxstech/aura-spatial-engine",
    featured: true
  },
  {
    id: "proj-2",
    title: "Anomalous AI Agent",
    description: "Smart cognitive model pipeline proxy with zero-latency speech translation streams and context-aware Vector RAG databases.",
    category: "Artificial Intelligence",
    tags: ["Gemini API", "TypeScript", "Next.js", "Vector DB"],
    image: "https://picsum.photos/seed/artificial/800/500",
    liveUrl: "https://example.com/ai",
    githubUrl: "https://github.com/craxstech/anomalous-ai",
    featured: true
  },
  {
    id: "proj-3",
    title: "Quantum Ledger Portal",
    description: "Decentralized state verification portal executing cryptographically sealed block transfers using multi-party computations.",
    category: "Web Applications",
    tags: ["Next.js", "Tailwind CSS", "Solidity", "Ethers.js"],
    image: "https://picsum.photos/seed/quantum/800/500",
    liveUrl: "https://example.com/ledger",
    githubUrl: "https://github.com/craxstech/quantum-ledger",
    featured: false
  }
];

export const DEFAULT_MESSAGES: ContactMessage[] = [
  {
    id: "msg-1",
    name: "Genevieve Mercer",
    email: "genevieve.mercer@cyberdyne.io",
    subject: "Holographic Workspace Consultation",
    message: "We need expert counsel on wrapping physical voxel projections in real-time browser shaders. Your spatial aura layouts are perfect blueprints for our ongoing project.",
    createdAt: Date.now() - 3600000 * 2.5,
    status: "unread"
  },
  {
    id: "msg-2",
    name: "Alaric Sterling",
    email: "sterling@helios-labs.com",
    subject: "Next-Gen AI Broker Infrastructure",
    message: "Looking to interface our custom server orchestration system with your full-stack state engines. Can we set up a briefing next Tuesday?",
    createdAt: Date.now() - 3600000 * 24 * 1.5,
    status: "read"
  }
];

export const DEFAULT_LOGS: SystemLog[] = [
  {
    id: "log-1",
    timestamp: Date.now() - 3600000 * 4,
    action: "AUTHORIZED_SUPERVISOR_SESSION",
    userEmail: "craxstech@gmail.com",
    details: "Node operator keys verified; privilege delegation level-1 active for session auth cluster."
  },
  {
    id: "log-2",
    timestamp: Date.now() - 3600000 * 12,
    action: "DATABASE_MIRROR_FALLBACK",
    userEmail: "SYSTEM_AGENT",
    details: "Failed connection response from remote Firestore instance; successfully mounted local memory fallback."
  }
];
