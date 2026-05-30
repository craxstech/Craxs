'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { stateStore, checkIfAdmin } from '@/lib/state-manager';
import { isFirebaseConfigured } from '@/lib/firebase';
import { Project, ContactMessage, SystemLog } from '@/lib/portfolio-data';
import { 
  ShieldAlert, 
  ArrowLeft, 
  Plus, 
  Trash, 
  Edit, 
  Mail, 
  Activity, 
  LogOut, 
  X, 
  BookOpen, 
  Terminal, 
  Layers
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function AdminPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  // Synchronized stores
  const [projects, setProjects] = useState<Project[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [logs, setLogs] = useState<SystemLog[]>([]);

  // Workspace Tabs
  const [activeTab, setActiveTab] = useState<'projects' | 'messages' | 'logs'>('projects');

  // Creation/Editing State Modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Partial<Project> | null>(null);

  // Form Fields
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formCategory, setFormCategory] = useState('3D & Interactive');
  const [formTags, setFormTags] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formLiveUrl, setFormLiveUrl] = useState('');
  const [formGithubUrl, setFormGithubUrl] = useState('');
  const [formFeatured, setFormFeatured] = useState(false);

  // Sync state data core
  useEffect(() => {
    stateStore.init();
    const handleSync = () => {
      setCurrentUser(stateStore.currentUser);
      setIsAdmin(checkIfAdmin(stateStore.currentUser));
      setProjects(stateStore.projects);
      setMessages(stateStore.messages);
      setLogs(stateStore.logs);
      setLoading(stateStore.isAuthLoading);
    };
    handleSync();
    return stateStore.subscribe(handleSync);
  }, []);

  const handleLogout = async () => {
    await stateStore.logout();
    router.push('/');
  };

  // Open Form for Editing/Creating
  const openProjectForm = (project: Project | null = null) => {
    if (project) {
      setEditingProject(project);
      setFormTitle(project.title);
      setFormDesc(project.description);
      setFormCategory(project.category);
      setFormTags(project.tags.join(', '));
      setFormImage(project.image);
      setFormLiveUrl(project.liveUrl || '');
      setFormGithubUrl(project.githubUrl || '');
      setFormFeatured(project.featured);
    } else {
      setEditingProject(null);
      setFormTitle('');
      setFormDesc('');
      setFormCategory('3D & Interactive');
      setFormTags('');
      setFormImage(`https://picsum.photos/seed/project-${Date.now()}/800/500`);
      setFormLiveUrl('');
      setFormGithubUrl('');
      setFormFeatured(false);
    }
    setIsFormOpen(true);
  };

  // Project Document Saver
  const handleSaveProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle || !formDesc) return;

    const parsedTags = formTags
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    const projectPayload = {
      id: editingProject?.id,
      title: formTitle,
      description: formDesc,
      category: formCategory,
      tags: parsedTags,
      image: formImage || `https://picsum.photos/seed/${formTitle}/800/500`,
      liveUrl: formLiveUrl,
      githubUrl: formGithubUrl,
      featured: formFeatured,
    };

    try {
      await stateStore.saveProject(projectPayload);
      setIsFormOpen(false);
      setEditingProject(null);
    } catch (e) {
      console.error(e);
    }
  };

  // Project Document Removal Tracker
  const handleDeleteProject = async (id: string) => {
    if (confirm("Are you sure you want to remove this project node?")) {
      await stateStore.deleteProject(id);
    }
  };

  // Message Inquiry Toggle read/unread status
  const handleToggleMessageStatus = async (msg: ContactMessage) => {
    const nextStatus = msg.status === 'unread' ? 'read' : 'unread';
    await stateStore.updateMessageStatus(msg.id, nextStatus);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-mesh-dark">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-2 border-[#FF5E36]/30 border-t-[#FF5E36] rounded-full animate-spin mx-auto"></div>
          <p className="font-mono text-xs text-slate-400 tracking-widest uppercase">Decryption Keys Handshaking...</p>
        </div>
      </div>
    );
  }

  // Access Control Guard
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-mesh-dark relative overflow-hidden">
        {/* Glowing backdrop warning light */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-red-500/5 blur-[120px] pointer-events-none -z-10" />

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md glassmorphism rounded-[2.5rem] p-8 text-center border border-red-500/15 shadow-2xl relative"
        >
          {/* Holographic warning element */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-60" />

          <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-6">
            <ShieldAlert className="w-8 h-8 text-red-400" />
          </div>

          <div className="space-y-3 mb-8">
            <h2 className="font-display font-semibold text-2xl text-white tracking-tight">Access Protocol Rejected</h2>
            <div className="font-mono text-[10px] text-red-300">SECURITY PRIVILEGE: INSUFFICIENT</div>
            <p className="font-sans text-xs text-slate-400 leading-relaxed">
              Only authorized operator keys registered within the cloud cluster databases may authenticate into details of deployment. 
              {currentUser ? (
                <span className="block mt-2 font-mono text-[9px] text-slate-300 bg-black/30 p-2 rounded-xl">Current Key: {currentUser.email}</span>
              ) : (
                <span className="block mt-2">Please login first to continue.</span>
              )}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            {!currentUser ? (
              <button
                onClick={() => stateStore.loginWithGoogle()}
                className="w-full py-3 bg-gradient-to-r from-red-500/20 to-red-600/20 border border-red-500/40 text-red-300 hover:text-white rounded-xl font-mono text-[9.5px] uppercase tracking-wider hover:bg-red-500/30 transition-all duration-300"
              >
                Authenticate Operator
              </button>
            ) : (
              <button
                onClick={handleLogout}
                className="w-full py-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 font-mono text-[9.5px] text-slate-300 transition-all duration-300"
              >
                De-authorize Profile
              </button>
            )}

            <Link
              href="/"
              className="flex items-center justify-center gap-1.5 text-xs text-slate-550 hover:text-slate-300 font-mono text-[10px] uppercase mt-2 py-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Public Deck</span>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // Active Admin Panel Frame
  return (
    <div id="admin-root" className="min-h-screen bg-[#0D0D0D] flex flex-col lg:flex-row relative text-slate-100">
      
      {/* BACKGROUND PARTICLES ACCENT */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-[#FF5E36]/10 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-[#FFAE21]/10 rounded-full blur-[150px] pointer-events-none -z-10" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-[#FF5E36]/5 rounded-full blur-[100px] rotate-45 pointer-events-none -z-10" />

      {/* 1. LEFT SIDEBAR PANEL */}
      <aside className="w-full lg:w-80 lg:border-r border-white/10 bg-[#0D0D0D]/85 backdrop-blur-2xl p-6 md:p-8 flex flex-col justify-between gap-8 z-20 shrink-0">
        <div className="space-y-8">
          
          {/* Logo Brand Header */}
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-[#FF5E36] to-[#FFAE21] rounded-lg flex items-center justify-center shadow-lg shadow-[#FF5E36]/20">
              <BookOpen className="w-4 h-4 text-slate-950" />
            </div>
            <div>
              <span className="font-display font-bold text-base tracking-widest text-white uppercase">AURA<span className="text-[#FF5E36]">.IO</span></span>
              <span className="block font-mono text-[8px] text-slate-550 tracking-widest">SECURE TERMINAL</span>
            </div>
          </Link>

          {/* User Profile Summary */}
          <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#FF5E36]/10 border border-[#FF5E36]/20 flex items-center justify-center font-mono text-[#FF5E36] text-xs font-bold uppercase">
                {currentUser?.email?.[0] || 'A'}
              </div>
              <div className="overflow-hidden">
                <div className="text-xs font-sans font-semibold text-white truncate max-w-[150px]" title={currentUser?.email}>
                  {currentUser?.email}
                </div>
                <div className="font-mono text-[8px] text-[#FF5E36] tracking-wider">ROOT SUPERVISOR</div>
              </div>
            </div>

            <div className="border-t border-white/10 pt-3 flex flex-col gap-1 text-[9px] font-mono leading-none">
              <span className="text-slate-500">CLOUD NODE STATUS:</span>
              <span className="text-slate-200 flex items-center gap-1.5 font-bold mt-1">
                <span className={`w-1.5 h-1.5 rounded-full ${isFirebaseConfigured ? 'bg-[#FF5E36]' : 'bg-amber-400 animate-pulse'}`} />
                {isFirebaseConfigured ? 'FIRESTORE CLUSTER LIVE' : 'LOCAL FALLBACK BUFFER'}
              </span>
            </div>
          </div>

          {/* Workspace Navigations tabs */}
          <nav className="flex flex-col gap-1.5">
            <div className="font-mono text-[8px] text-slate-500 uppercase tracking-widest px-2 mb-2">Workspace Units</div>
            
             <button
              onClick={() => setActiveTab('projects')}
              className={`flex items-center justify-between w-full px-4 py-3 rounded-xl font-sans text-xs font-semibold tracking-wide text-left transition-all duration-300 cursor-pointer ${
                activeTab === 'projects'
                  ? 'bg-gradient-to-r from-[#FF5E36]/10 to-transparent border-l-2 border-[#FF5E36] text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/3'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Layers className="w-4 h-4 text-[#FF5E36]" />
                <span>Portfolio Projects</span>
              </span>
              <span className="text-[9px] font-bold text-slate-555">{projects.length}</span>
            </button>

            <button
              onClick={() => setActiveTab('messages')}
              className={`flex items-center justify-between w-full px-4 py-3 rounded-xl font-sans text-xs font-semibold tracking-wide text-left transition-all duration-300 cursor-pointer ${
                activeTab === 'messages'
                  ? 'bg-gradient-to-r from-[#FF5E36]/10 to-transparent border-l-2 border-[#FF5E36] text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/3'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#FFAE21]" />
                <span>Message Inquiries</span>
              </span>
              <span className="text-[9px] font-bold text-slate-555">
                {messages.filter(m => m.status === 'unread').length} / {messages.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('logs')}
              className={`flex items-center justify-between w-full px-4 py-3 rounded-xl font-sans text-xs font-semibold tracking-wide text-left transition-all duration-300 cursor-pointer ${
                activeTab === 'logs'
                  ? 'bg-gradient-to-r from-[#FF5E36]/10 to-transparent border-l-2 border-[#FF5E36] text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/3'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Terminal className="w-4 h-4 text-[#FF5E36]" />
                <span>Security logs</span>
              </span>
              <span className="text-[9px] font-bold text-slate-555">{logs.length}</span>
            </button>
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="space-y-4">
          <Link
            href="/"
            className="flex items-center gap-2 px-4 py-3 text-slate-400 hover:text-white transition-all duration-300 rounded-xl font-sans text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Landing</span>
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-4 py-3 text-red-400 hover:bg-red-500/5 transition-all duration-300 rounded-xl font-sans text-xs font-semibold border border-red-500/10 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Terminate Session</span>
          </button>
        </div>
      </aside>

      {/* 2. MAIN WORKSPACE */}
      <main className="flex-grow p-6 md:p-8 lg:p-10 space-y-8 z-10">
        
        {/* Workspace Top Header + Stats Cards */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-display font-medium text-2xl tracking-normal text-white">System Supervisor Panel</h1>
            <p className="font-mono text-[9px] text-slate-400">STATE ENH // AUTHENTICATED: LEVEL-1 ADMIN TERMINAL</p>
          </div>

          <div className="font-mono text-[10px] text-slate-400 flex items-center gap-2 p-2 bg-white/5 border border-white/10 rounded-xl">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF5E36] animate-ping" />
            <span>Operational State: Secure Sync</span>
          </div>
        </div>

        {/* STATS MODULE PANEL */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div id="stat-projects" className="p-5 bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl space-y-3 shadow-lg hover:border-white/20 transition-all">
            <div className="flex justify-between items-center text-slate-400 font-mono text-[9px]">
              <span>ACTIVE WORKS</span>
              <Layers className="w-4 h-4 text-[#FF5E36]" />
            </div>
            <div className="font-display font-bold text-3xl text-white">
              {projects.length}
            </div>
            <p className="font-sans text-[10px] text-slate-400">Total displayed portfolio project blocks.</p>
          </div>

          <div id="stat-messages" className="p-5 bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl space-y-3 shadow-lg hover:border-white/20 transition-all">
            <div className="flex justify-between items-center text-slate-400 font-mono text-[9px]">
              <span>CONTACT INQUIRIES</span>
              <Mail className="w-4 h-4 text-[#FFAE21]" />
            </div>
            <div className="font-display font-bold text-3xl text-white flex items-baseline gap-2">
              <span>{messages.filter(m => m.status === 'unread').length}</span>
              <span className="text-xs font-mono font-normal text-slate-500">/{messages.length} unread</span>
            </div>
            <p className="font-sans text-[10px] text-slate-400">Secure proposals submitted by clients.</p>
          </div>

          <div id="stat-sync" className="p-5 bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl space-y-3 shadow-lg hover:border-white/20 transition-all">
            <div className="flex justify-between items-center text-slate-400 font-mono text-[9px]">
              <span>SECURITY JOURNAL LOGS</span>
              <Activity className="w-4 h-4 text-[#FF5E36]" />
            </div>
            <div className="font-display font-bold text-3xl text-white">
              {logs.length}
            </div>
            <p className="font-sans text-[10px] text-slate-400">Immutable chronological activity blocks recorded.</p>
          </div>
        </div>

        {/* WORKSPACE DETAILED VIEWER */}
        <div className="bg-zinc-900/40 border border-white/10 rounded-3xl p-6 relative">
          
          {/* TAB 1: PORTFOLIO PROJECTS */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-4 border-b border-white/10 pb-4">
                <div className="space-y-1">
                  <h3 className="font-sans font-semibold text-white">Portfolio Document Logs</h3>
                  <p className="font-mono text-[9px] text-slate-400">CREATE, UPDATE OR TERMINATE DISPLAY PROJECTS IN REAL-TIME.</p>
                </div>
                
                <button
                  onClick={() => openProjectForm()}
                  className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#FF5E36] to-[#FFAE21] hover:brightness-110 rounded-full font-sans text-xs font-bold text-slate-950 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-[#FF5E36]/20 hover:shadow-[0_0_20px_rgba(255,94,54,0.3)] cursor-pointer transition-all duration-300"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Provision New Node</span>
                </button>
              </div>

              {/* Data Table */}
              <div className="overflow-x-auto font-sans">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400 font-mono text-[10px] tracking-wider uppercase">
                      <th className="py-3 px-4">Cover info</th>
                      <th className="py-3 px-4">Identification</th>
                      <th className="py-3 px-4">Project Classification</th>
                      <th className="py-3 px-4">Interactive properties</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((proj) => (
                      <tr key={proj.id} className="border-b border-white/5 hover:bg-white/5 transition-colors duration-200">
                        <td className="py-3 px-4">
                          <img 
                            src={proj.image} 
                            alt={proj.title} 
                            referrerPolicy="no-referrer"
                            className="w-16 h-10 object-cover rounded-lg border border-white/10 font-mono text-[8px]" 
                          />
                        </td>
                        <td className="py-3 px-4 font-sans max-w-xs">
                          <div className="font-semibold text-white">{proj.title}</div>
                          <div className="text-[10px] text-slate-400 line-clamp-1 truncate">{proj.description}</div>
                        </td>
                        <td className="py-3 px-4 font-sans text-[10px]">
                          <span className="px-2.5 py-0.5 bg-[#FFAE21]/5 text-[#FFAE21] border border-[#FFAE21]/15 rounded-full text-[10px] font-semibold">
                            {proj.category}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-[9px] text-slate-400">
                          <div className="flex flex-wrap gap-1">
                            {proj.featured && <span className="text-[#FF5E36] font-bold bg-[#FF5E36]/15 border border-[#FF5E36]/10 px-1 rounded">FEATURED</span>}
                            {proj.tags.slice(0, 3).map(t => (
                              <span key={t} className="bg-white/5 px-1 rounded border border-white/5">#{t}</span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openProjectForm(proj)}
                              className="p-1 px-2.5 text-slate-400 hover:text-white hover:bg-white/5 border border-white/5 rounded-lg font-mono text-[9px] flex items-center gap-1 transition-all"
                            >
                              <Edit className="w-3 h-3 text-[#FFAE21]" />
                              <span>Edit</span>
                            </button>
                            <button
                              onClick={() => handleDeleteProject(proj.id)}
                              className="p-1 px-2.5 text-red-400 hover:text-red-300 hover:bg-red-500/5 border border-red-500/10 rounded-lg font-mono text-[9px] flex items-center gap-1 transition-all"
                            >
                              <Trash className="w-3 h-3 text-red-500" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: CLIENT INQUIRIES */}
          {activeTab === 'messages' && (
            <div className="space-y-6">
              <div className="border-b border-white/10 pb-4">
                <h3 className="font-sans font-semibold text-white">Client Inquiry Mailbox</h3>
                <p className="font-mono text-[9px] text-slate-400">READ AND RETRIEVE SECURE CLIENT COMMUNICATIONS SUBMITTED VIA PUBLIC DESK.</p>
              </div>

              {messages.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <Mail className="w-8 h-8 text-slate-500 mx-auto animate-pulse" />
                  <p className="font-mono text-[10px] text-slate-400">MAILBOX IS VACANT. NO INQUIRIES LOGGED.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <motion.div
                      id={`client-message-${msg.id}`}
                      key={msg.id}
                      className={`p-5 rounded-2xl border transition-all duration-300 relative ${
                        msg.status === 'unread'
                          ? 'bg-[#FF5E36]/5 border-[#FF5E36]/30 shadow-lg shadow-[#FF5E36]/5'
                          : 'bg-white/5 border-white/10'
                      }`}
                    >
                      {/* Read status indicator circle */}
                      <span className={`absolute top-5 right-5 w-2 h-2 rounded-full ${
                        msg.status === 'unread' ? 'bg-[#FF5E36] animate-pulse' : 'bg-slate-600'
                      }`} />

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="md:col-span-1 space-y-1 border-b md:border-b-0 md:border-r border-white/10 pb-3 md:pb-0 font-mono text-[10px]">
                          <div className="font-sans font-bold text-xs text-white truncate">{msg.name}</div>
                          <div className="text-[#FF5E36] truncate hover:text-[#FFAE21] transition-colors font-sans">{msg.email}</div>
                          <div className="text-slate-500 mt-2 text-[9px]">{new Date(msg.createdAt).toLocaleString()}</div>
                          
                          <div className="pt-3">
                            <button
                              onClick={() => handleToggleMessageStatus(msg)}
                              className={`px-2 py-0.5 rounded-full text-[8.5px] uppercase font-bold tracking-wider hover:scale-[1.01] transition-all duration-150 cursor-pointer ${
                                msg.status === 'unread'
                                  ? 'bg-[#FF5E36]/20 text-[#FF5E36] border border-[#FF5E36]/30'
                                  : 'bg-slate-900 text-slate-400 border border-white/10'
                              }`}
                            >
                              {msg.status === 'unread' ? 'MARK AS READ' : 'MARK UNREAD'}
                            </button>
                          </div>
                        </div>

                        <div className="md:col-span-3 space-y-2">
                          <div className="font-sans text-xs font-semibold text-white">{msg.subject}</div>
                          <p className="font-sans text-xs leading-relaxed max-w-2xl bg-black/15 p-4 rounded-xl border border-white/5 text-slate-300">
                             {msg.message}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: SYSTEM SECURITY LOGS */}
          {activeTab === 'logs' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="space-y-1">
                  <h3 className="font-sans font-semibold text-white">Immutable Security Journal</h3>
                  <p className="font-mono text-[9px] text-slate-400">CHRONOLOGICAL EVENT REGISTRY MONITORING SYSTEM WRITE THRESHOLDS.</p>
                </div>
                
                <div className="font-mono text-[9px] text-slate-400 p-1.5 bg-black/40 rounded-lg border border-white/10">
                  JOURNAL SECTOR: LIVE
                </div>
              </div>

              {/* Digital Terminal Wrapper */}
              <div id="virtual-terminal-viewport" className="bg-[#0D0D0D] rounded-2xl border border-[#FF5E36]/10 p-5 font-mono text-[10.5px] text-slate-300 max-h-[450px] overflow-y-auto space-y-3 scrollbar-thin scrollbar-thumb-[#FF5E36]/40 scrollbar-track-transparent">
                
                {/* Terminal Header */}
                <div className="flex items-center justify-between text-slate-500 text-[9px] border-b border-white/10 pb-2 mb-3">
                  <span>AURA SECURITY PROTOCOL SHELL-v2.09</span>
                  <span>UTC MONITOR ACCESS SUCCESSFUL</span>
                </div>

                {logs.map((log) => (
                  <div key={log.id} className="hover:bg-white/2 p-2 rounded-lg transition-colors border-l-2 border-[#FF5E36]/30 pl-3">
                    <div className="flex items-start md:items-center justify-between flex-wrap gap-2 text-slate-500 text-[9px]">
                      <span className="text-[#FFAE21] font-bold">{new Date(log.timestamp).toISOString()}</span>
                      <span className="text-slate-400 font-semibold text-[8px]">{log.userEmail}</span>
                    </div>
                    <div className="text-white mt-1 font-semibold">{log.action}</div>
                    {log.details && (
                      <p className="text-slate-400 text-[10px] mt-0.5 leading-snug font-sans pl-1.5 border-l border-white/10">
                        {log.details}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </main>

      {/* 3. PROVISIONING FORM DIALOG MODAL */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Backdrop blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFormOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

             {/* Modal Card frame */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-2xl bg-[#0D0D0D] border border-white/15 rounded-3xl overflow-hidden z-10 relative max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              <div className="p-6 md:p-8 space-y-6">
                
                {/* Title Segment */}
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="space-y-1">
                    <span className="font-mono text-[10px] text-[#FF5E36] uppercase tracking-widest font-bold">Document Creator Node</span>
                    <h3 className="font-display font-medium text-lg text-white">
                      {editingProject ? 'Modify Portfolio Project' : 'Provision Portfolio Project'}
                    </h3>
                  </div>
                  
                  <button
                    onClick={() => setIsFormOpen(false)}
                    className="p-1.5 hover:bg-white/5 rounded-full text-slate-400 hover:text-white transition-all border border-white/10 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Main Inputs payload */}
                <form onSubmit={handleSaveProjectSubmit} className="space-y-4 font-sans">
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block font-sans text-xs font-semibold text-slate-300">PROJECT TITLE</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Aura Spatial Core"
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        className="w-full px-4 py-3 bg-white/5 rounded-xl border border-white/10 focus:border-[#FF5E36]/50 text-xs text-white focus:outline-none placeholder:text-slate-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block font-sans text-xs font-semibold text-slate-300">CLASSIFICATION CATEGORY</label>
                      <select
                        value={formCategory}
                        onChange={(e) => setFormCategory(e.target.value)}
                        className="w-full px-4 py-3 bg-white/5 rounded-xl border border-white/10 focus:border-[#FF5E36]/50 text-xs text-white focus:outline-none cursor-pointer"
                      >
                        <option value="3D & Interactive" className="bg-[#0D0D0D]">3D & Interactive</option>
                        <option value="Artificial Intelligence" className="bg-[#0D0D0D]">Artificial Intelligence</option>
                        <option value="Web Applications" className="bg-[#0D0D0D]">Web Applications</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-sans text-xs font-semibold text-slate-300">DESCRIPTIVE PARAGRAPH</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Enter detailed technical features and framework boundaries..."
                      value={formDesc}
                      onChange={(e) => setFormDesc(e.target.value)}
                      className="w-full px-4 py-3 bg-white/5 rounded-xl border border-white/10 focus:border-[#FF5E36]/50 text-xs text-white focus:outline-none resize-none placeholder:text-slate-500 font-sans"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block font-sans text-xs font-semibold text-slate-300">TECHNOLOGY TAG LABELS (comma delimited)</label>
                      <input
                        type="text"
                        placeholder="React, Three.js, WebGL, Shader"
                        value={formTags}
                        onChange={(e) => setFormTags(e.target.value)}
                        className="w-full px-4 py-3 bg-white/5 rounded-xl border border-white/10 focus:border-[#FF5E36]/50 text-xs text-white focus:outline-none placeholder:text-slate-500 file:font-sans"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block font-sans text-xs font-semibold text-slate-300">REPRESENTATIONAL IMAGE URL</label>
                      <input
                        type="text"
                        placeholder="https://picsum.photos/seed/aura/800/500"
                        value={formImage}
                        onChange={(e) => setFormImage(e.target.value)}
                        className="w-full px-4 py-3 bg-white/5 rounded-xl border border-white/10 focus:border-[#FF5E36]/50 text-xs text-white focus:outline-none placeholder:text-slate-500 font-sans"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block font-sans text-xs font-semibold text-slate-300">LIVE WEBSITE DEMO LINK</label>
                      <input
                        type="text"
                        placeholder="https://example.com/demo"
                        value={formLiveUrl}
                        onChange={(e) => setFormLiveUrl(e.target.value)}
                        className="w-full px-4 py-3 bg-white/5 rounded-xl border border-white/10 focus:border-[#FF5E36]/50 text-xs text-white focus:outline-none placeholder:text-slate-500 font-sans"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block font-sans text-xs font-semibold text-slate-300">GITHUB REPOSITORY LINK</label>
                      <input
                        type="text"
                        placeholder="https://github.com/profile/repo"
                        value={formGithubUrl}
                        onChange={(e) => setFormGithubUrl(e.target.value)}
                        className="w-full px-4 py-3 bg-white/5 rounded-xl border border-white/10 focus:border-[#FF5E36]/50 text-xs text-white focus:outline-none placeholder:text-slate-500 font-sans"
                      />
                    </div>
                  </div>

                  <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3">
                    <input
                      id="checkbox-featured"
                      type="checkbox"
                      checked={formFeatured}
                      onChange={(e) => setFormFeatured(e.target.checked)}
                      className="w-4 h-4 rounded bg-[#0D0D0D] accent-[#FF5E36] border-white/10 cursor-pointer"
                    />
                    <div>
                      <label htmlFor="checkbox-featured" className="block font-sans text-xs font-semibold text-white tracking-wide cursor-pointer select-none">
                        MARK AS FEATURED ON TIMELINE HERO
                      </label>
                      <span className="block font-sans text-[10px] text-slate-450">Featured items display larger and receive top grid sequencing.</span>
                    </div>
                  </div>

                  <div className="pt-4 flex justify-end gap-3 font-sans text-xs">
                    <button
                      type="button"
                      onClick={() => setIsFormOpen(false)}
                      className="px-6 py-3 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 font-sans text-xs font-semibold text-slate-300 hover:text-white transition-all duration-300 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-3 bg-gradient-to-r from-[#FF5E36] to-[#FFAE21] rounded-full font-sans text-xs font-bold text-slate-950 shadow-lg shadow-[#FF5E36]/10 hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 cursor-pointer"
                    >
                      {editingProject ? 'Commit Document Updates' : 'Publish Document Node'}
                    </button>
                  </div>

                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
