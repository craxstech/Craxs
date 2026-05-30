'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { stateStore } from '@/lib/state-manager';
import { Project } from '@/lib/portfolio-data';
import ThreeCanvas from '@/components/ThreeCanvas';
import { 
  Sparkles, 
  ExternalLink, 
  Github, 
  Mail, 
  CheckCircle2, 
  AlertCircle, 
  Layers, 
  ArrowRight,
  ChevronRight,
  Code2,
  Cpu,
  Tv
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function LandingPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  
  // Navigation active focus
  const [activeNav, setActiveNav] = useState('heritage');

  // Contact Message state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  
  // Submit state triggers
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  // Load and listen to state changes
  useEffect(() => {
    stateStore.init();
    const handleSync = () => {
      setProjects(stateStore.projects);
    };
    handleSync();
    return stateStore.subscribe(handleSync);
  }, []);

  // Filter categorization rules
  const filteredProjects = selectedCategory === 'All' 
    ? projects 
    : projects.filter(p => p.category === selectedCategory);

  const categories = ['All', '3D & Interactive', 'Artificial Intelligence', 'Web Applications'];

  // Submit secure contact inquiry form
  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMessage) return;

    setSubmitStatus('loading');
    try {
      await stateStore.submitInquiry(
        contactName,
        contactEmail,
        contactSubject || "General Collaboration Engagement",
        contactMessage
      );
      
      // Reset form on success
      setContactName('');
      setContactEmail('');
      setContactSubject('');
      setContactMessage('');
      setSubmitStatus('success');

      // Clear success trigger after delay
      setTimeout(() => setSubmitStatus('idle'), 5000);
    } catch (e) {
      console.error(e);
      setSubmitStatus('error');
    }
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case '3D & Interactive': return <Tv className="w-4 h-4 text-[#FF5E36]" />;
      case 'Artificial Intelligence': return <Cpu className="w-4 h-4 text-[#FFAE21]" />;
      default: return <Code2 className="w-4 h-4 text-[#FF5E36]" />;
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0D0D0D] text-[#FAFAFA] font-sans overflow-x-hidden selection:bg-orange-500/30 selection:text-white pb-16">
      
      {/* 3D WEBGL INTERACTIVE CONSTALLATION CONSTANTS */}
      <ThreeCanvas />

      {/* Mesh Gradient Background Elements */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-[#FF5E36]/15 rounded-full blur-[120px] pointer-events-none -z-10"></div>
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-[#FFAE21]/10 rounded-full blur-[150px] pointer-events-none -z-10"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-[#FF5E36]/5 rounded-full blur-[100px] rotate-45 pointer-events-none -z-10"></div>

      {/* FIXED FLOATING GLASS HEADER */}
      <header className="sticky top-0 w-full z-45 backdrop-blur-md border-b border-white/10 bg-white/5 py-4 px-6 md:px-12 flex items-center justify-between transition-all duration-300">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-gradient-to-br from-[#FF5E36] to-[#FFAE21] rounded-lg flex items-center justify-center shadow-lg shadow-[#FF5E36]/20">
            <Sparkles className="w-4 h-4 text-slate-950" />
          </div>
          <div>
            <span className="font-display font-bold text-base tracking-widest text-white uppercase">AURA<span className="text-[#FF5E36]">.IO</span></span>
            <span className="block font-mono text-[8px] text-slate-400 leading-none">VERSION 2.11</span>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-8 font-sans text-xs font-semibold tracking-wide text-slate-400">
          <a href="#hero" className="hover:text-white transition-colors">Heritage</a>
          <a href="#projects" className="hover:text-white transition-colors">Curations</a>
          <a href="#engagement" className="hover:text-white transition-colors">Proposal</a>
        </nav>

        <div className="flex items-center gap-4">
          <Link
            href="/admin"
            className="px-5 py-2 text-xs font-semibold bg-white text-slate-950 rounded-full shadow-lg hover:bg-slate-200 transition-all duration-300"
          >
            Supervisor Panel
          </Link>
        </div>
      </header>

      {/* 1. HERO HERITAGE GRAPH */}
      <section id="hero" className="relative h-[calc(100vh-72px)] max-h-[calc(100vh-72px)] flex flex-col justify-center items-center px-6 md:px-12 text-center max-w-7xl mx-auto z-10 overflow-hidden">
        <div className="space-y-6 max-w-4xl">
          
          {/* Accent chip indicator */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-[#FF5E36]/10 border border-[#FF5E36]/20 rounded-full font-mono text-[10px] text-[#FF5E36] tracking-wider uppercase backdrop-blur-md mx-auto"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF5E36] animate-pulse" />
            <span>Operational Sandbox Live Network &bull; Firestore Sync Active</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-display font-medium text-4xl sm:text-6xl md:text-7xl tracking-tight text-white leading-[1.05]"
          >
            Architecting <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF5E36] via-[#FFAE21] to-[#FF5E36] italic font-semibold">interactive</span> digital gravity
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="font-sans text-sm md:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed"
          >
            A high-end development showcase fusing responsive WebGL canvas arrays, complex full-stack Firestore data state mirrors, and beautifully detailed visual glassmorphism mechanics.
          </motion.p>
          
          {/* CTA Grid trigger buttons */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="flex flex-wrap justify-center items-center gap-4 pt-4"
          >
            <a
              href="#projects"
              className="px-6 py-3 bg-gradient-to-r from-[#FF5E36] to-[#FFAE21] text-slate-950 hover:brightness-110 rounded-full font-sans text-xs font-bold shadow-lg shadow-[#FF5E36]/20 hover:shadow-[0_0_20px_rgba(255,94,54,0.4)] flex items-center gap-2 hover:scale-[1.02] transition-all duration-300"
            >
              <span>Explore Curations</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>

            <a
              href="#engagement"
              className="px-6 py-3 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 font-sans text-xs font-semibold text-slate-300 hover:text-white transition-all duration-300 flex items-center gap-2"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Submit Proposal</span>
            </a>
          </motion.div>

        </div>
      </section>

      {/* 2. CHOSEN FEATURES/PORTFOLIO CURATIONS */}
      <section id="projects" className="py-20 px-6 md:px-12 max-w-7xl mx-auto relative space-y-12 z-20">
        <div className="absolute top-[20%] left-[5%] w-[400px] h-[400px] bg-[#FF5E36]/5 blur-[120px] pointer-events-none -z-10" />
        
        <div className="border-t border-white/10 pt-16 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <span className="font-mono text-[10px] text-[#FF5E36] uppercase tracking-widest font-bold">Document timeline roster</span>
            <h2 className="font-display font-medium text-3xl md:text-4xl text-white tracking-tight">Curated Project Nodes</h2>
            <p className="font-sans text-xs text-slate-400 max-w-md">Chronological curation segment showcasing interactive 3D, artificial intelligence integration systems, and advanced full-stack models.</p>
          </div>

          {/* Filtering Engine Tabs selector */}
          <div className="flex flex-wrap gap-1.5 p-1 backdrop-blur-md border border-white/10 bg-white/5 rounded-full">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full font-sans text-xs transition-all duration-300 cursor-pointer ${
                  selectedCategory === cat 
                    ? 'bg-white text-slate-950 font-bold shadow-md' 
                    : 'text-slate-400 hover:text-white font-medium'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* PROJECTS GRID CARD COMPONENT */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((proj, idx) => (
              <motion.article
                id={`project-node-card-${proj.id}`}
                key={proj.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.5, delay: idx * 0.05 }}
                className="group relative flex flex-col justify-between bg-zinc-900/40 border border-white/10 backdrop-blur-xl rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 hover:border-[#FF5E36]/30 hover:shadow-[#FF5E36]/5 hover:-translate-y-1"
              >
                
                {/* Visual Cover wrapper */}
                <div className="relative aspect-[16/10] overflow-hidden">
                  <span className="absolute inset-0 bg-slate-950/20 z-10 group-hover:bg-slate-950/0 transition-all duration-300" />
                  <img
                    src={proj.image}
                    alt={proj.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transform scale-100 group-hover:scale-[1.03] transition-all duration-500 bg-slate-900 font-mono text-center text-xs pt-12 text-slate-500"
                  />
                  
                  {/* Category chip label inside the cover */}
                  <div className="absolute top-4 left-4 z-20 flex items-center gap-1.5 px-3 py-1 bg-slate-950/80 border border-white/10 rounded-full backdrop-blur-md">
                    {getCategoryIcon(proj.category)}
                    <span className="font-mono text-[8px] text-slate-200 uppercase tracking-widest">{proj.category}</span>
                  </div>

                  {proj.featured && (
                    <div className="absolute top-4 right-4 z-20 px-2.5 py-0.5 bg-[#FF5E36]/10 border border-[#FF5E36]/30 rounded font-sans text-[8px] text-[#FF5E36] font-bold uppercase tracking-widest leading-none">
                      FEATURED
                    </div>
                  )}
                </div>

                {/* Card description details */}
                <div className="p-6 md:p-8 space-y-4 flex-grow flex flex-col justify-between bg-[#0e0e11]/75 backdrop-blur-3xl border-t border-white/10 rounded-b-2xl z-20">
                  <div className="space-y-2">
                    <h3 className="font-display font-semibold text-lg text-white group-hover:text-[#FF5E36] transition-colors">
                      {proj.title}
                    </h3>
                    <p className="font-sans text-xs text-slate-400 line-clamp-3 leading-relaxed">
                      {proj.description}
                    </p>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-white/10">
                    {/* Technology tags */}
                    <div className="flex flex-wrap gap-1">
                      {proj.tags.map((tag) => (
                        <span key={tag} className="font-mono text-[8.5px] uppercase text-[#FFAE21] bg-[#FFAE21]/5 px-2 py-0.5 border border-[#FFAE21]/10 rounded-md">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    {/* External hyperlinks */}
                    <div className="flex items-center gap-3 pt-2.5 px-3 py-1.5 bg-white/5 backdrop-blur-md rounded-xl border border-white/5 w-fit z-20">
                      {proj.liveUrl && (
                        <a
                          href={proj.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 font-sans text-xs font-semibold text-[#FF5E36] hover:text-[#FFAE21] transition-colors"
                        >
                          <span>Live Node</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}

                      {proj.githubUrl && (
                        <a
                          href={proj.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 font-sans text-xs font-semibold text-slate-400 hover:text-white transition-colors"
                        >
                          <Github className="w-3 h-3" />
                          <span>Code Repository</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>

              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      </section>

      {/* 3. SECURE COLLABORATION ENGAGEMENT FORM DESIGN */}
      <section id="engagement" className="py-20 px-6 md:px-12 max-w-4xl mx-auto relative z-20">
        <div className="absolute bottom-[10%] right-[5%] w-[350px] h-[350px] bg-[#FF5E36]/5 blur-[120px] pointer-events-none -z-10" />

        <div className="bg-[#0D0D0D]/65 border border-white/15 backdrop-blur-3xl rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden shadow-[#FF5E36]/5 z-20">
          
          {/* Subtle neon glowing accent strip */}
          <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#FF5E36] to-transparent opacity-60" />

          {/* Segment title */}
          <div className="text-center space-y-3 mb-10">
            <span className="font-mono text-[10px] text-[#FF5E36] uppercase tracking-widest font-bold">Secure communication cluster</span>
            <span className="block font-display font-medium text-3xl text-white tracking-tight">Initiate Proposal</span>
            <p className="font-sans text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              Dispatch transaction parameters regarding voxel system counseling or architectural cloud pipeline orchestration.
            </p>
          </div>

          <form onSubmit={handleInquirySubmit} className="space-y-5">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block font-sans text-xs font-semibold tracking-wide text-slate-300">IDENTIFIER NAME</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alaric Sterling"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 rounded-xl border border-white/10 focus:border-[#FF5E36]/50 focus:bg-white/10 text-xs text-white focus:outline-none transition-all placeholder:text-slate-500 font-sans"
                />
              </div>

              <div className="space-y-2">
                <label className="block font-sans text-xs font-semibold tracking-wide text-slate-300">TRANSACTION EMAIL</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. sterling@labs.io"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 rounded-xl border border-white/10 focus:border-[#FF5E36]/50 focus:bg-white/10 text-xs text-white focus:outline-none transition-all placeholder:text-slate-500 font-sans"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block font-sans text-xs font-semibold tracking-wide text-slate-300">INQUIRY SUBJECT</label>
              <input
                type="text"
                placeholder="e.g. Workspace Spatial Integration Consultation"
                value={contactSubject}
                onChange={(e) => setContactSubject(e.target.value)}
                className="w-full px-4 py-3 bg-white/5 rounded-xl border border-white/10 focus:border-[#FF5E36]/50 focus:bg-white/10 text-xs text-white focus:outline-none transition-all placeholder:text-slate-500 font-sans"
              />
            </div>

            <div className="space-y-2">
              <label className="block font-sans text-xs font-semibold tracking-wide text-slate-300">COLLABORATION MESSAGE</label>
              <textarea
                required
                rows={4}
                placeholder="Detail technical requirements, timeline blocks, and parameters..."
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                className="w-full px-4 py-3 bg-white/5 rounded-xl border border-white/10 focus:border-[#FF5E36]/50 focus:bg-white/10 text-xs text-white focus:outline-none resize-none transition-all placeholder:text-slate-500 font-sans"
              />
            </div>

            {/* Notification alert states */}
            <AnimatePresence mode="wait">
              {submitStatus === 'success' && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="p-4 bg-[#FF5E36]/10 border border-[#FF5E36]/30 text-[#FF5E36] rounded-xl flex items-center gap-2 font-sans text-xs"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Secure handshake established. Your message inquiries have been successfully logged.</span>
                </motion.div>
              )}

              {submitStatus === 'error' && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="p-4 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl flex items-center gap-2 font-sans text-xs"
                >
                  <AlertCircle className="w-4 h-4" />
                  <span>Secured handshake failed. Local fallback cache applied. Attempting retry later.</span>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={submitStatus === 'loading'}
              className="w-full py-3.5 bg-gradient-to-r from-[#FF5E36] to-[#FFAE21] hover:brightness-110 disabled:opacity-50 rounded-full font-sans text-xs font-bold text-slate-950 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#FF5E36]/10 cursor-pointer"
            >
              {submitStatus === 'loading' ? (
                <div className="w-4 h-4 border-2 border-slate-950/35 border-t-slate-950 rounded-full animate-spin" />
              ) : (
                <>
                  <Mail className="w-3.5 h-3.5" />
                  <span>Transmit Parameters</span>
                </>
              )}
            </button>

          </form>
        </div>
      </section>

      {/* FOOTER ACCENTS */}
      <footer className="relative z-10 flex flex-col md:flex-row items-center justify-between px-10 py-6 border-t border-white/5 bg-slate-950/50 backdrop-blur-sm gap-4">
        <div className="flex gap-8">
          <div className="flex flex-col">
            <span className="text-[9px] text-slate-500 uppercase tracking-wider">Deployment Status</span>
            <span className="text-[11px] font-mono text-[#FF5E36]">STABLE_BUILD_V2.11</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] text-slate-500 uppercase tracking-wider">Network Link</span>
            <span className="text-[11px] font-mono text-slate-300">SECURE_SYNC_ACTIVE</span>
          </div>
        </div>
        <div className="text-[10px] text-slate-500 font-mono uppercase text-center md:text-right">
          &copy; {new Date().getFullYear()} AURA LABS. ALL DEPLOYMENT NODES SECTOR-SECURED.
        </div>
      </footer>

    </div>
  );
}
