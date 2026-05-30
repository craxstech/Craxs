import { 
  isFirebaseConfigured, 
  auth, 
  db, 
  handleFirestoreError, 
  OperationType 
} from './firebase';
import { 
  Project, 
  ContactMessage, 
  SystemLog, 
  DEFAULT_PROJECTS, 
  DEFAULT_MESSAGES, 
  DEFAULT_LOGS 
} from './portfolio-data';
import { 
  onAuthStateChanged, 
  signOut, 
  GoogleAuthProvider, 
  signInWithPopup, 
  User 
} from 'firebase/auth';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  deleteDoc, 
  updateDoc, 
  query, 
  orderBy, 
  getDocs,
  serverTimestamp
} from 'firebase/firestore';

export function checkIfAdmin(user: any): boolean {
  if (!user) return false;
  return user.email === 'craxstech@gmail.com' || user.email === 'admin@aura.io';
}

type Subscriber = () => void;

class StateStore {
  public currentUser: User | { email: string; uid: string } | null = null;
  public projects: Project[] = [];
  public messages: ContactMessage[] = [];
  public logs: SystemLog[] = [];
  public isAuthLoading: boolean = true;
  
  private subscribers: Set<Subscriber> = new Set();
  private firebaseInitialized: boolean = false;
  private unsubscribers: (() => void)[] = [];

  constructor() {}

  public init() {
    if (this.firebaseInitialized) return;

    if (isFirebaseConfigured && auth && db) {
      // 1. Listen to Auth changes
      onAuthStateChanged(auth, (user) => {
        this.currentUser = user;
        this.isAuthLoading = false;
        
        // When auth is ready, listen to collections
        this.setupFirestoreListeners();
        this.notify();
      });
      this.firebaseInitialized = true;
    } else {
      // Local Storage Mockup engine
      this.isAuthLoading = false;
      this.loadLocalState();
      this.notify();
    }
  }

  public subscribe(fn: Subscriber): () => void {
    this.subscribers.add(fn);
    return () => {
      this.subscribers.delete(fn);
    };
  }

  private notify() {
    this.subscribers.forEach(sub => {
      try {
        sub();
      } catch (e) {
        console.error("Subscriber notification error", e);
      }
    });
  }

  private loadLocalState() {
    // Projects local sync
    const localProjects = localStorage.getItem('aura_projects');
    if (localProjects) {
      this.projects = JSON.parse(localProjects);
    } else {
      this.projects = [...DEFAULT_PROJECTS];
      localStorage.setItem('aura_projects', JSON.stringify(this.projects));
    }

    // Messages local sync
    const localMessages = localStorage.getItem('aura_messages');
    if (localMessages) {
      this.messages = JSON.parse(localMessages);
    } else {
      this.messages = [...DEFAULT_MESSAGES];
      localStorage.setItem('aura_messages', JSON.stringify(this.messages));
    }

    // Logs local sync
    const localLogs = localStorage.getItem('aura_logs');
    if (localLogs) {
      this.logs = JSON.parse(localLogs);
    } else {
      this.logs = [...DEFAULT_LOGS];
      localStorage.setItem('aura_logs', JSON.stringify(this.logs));
    }

    // Load custom mocked session if signed in locally
    const savedUser = sessionStorage.getItem('aura_mock_user');
    if (savedUser) {
      this.currentUser = JSON.parse(savedUser);
    }
  }

  private saveLocalItem(key: string, data: any) {
    if (typeof window !== 'undefined') {
      localStorage.setItem(key, JSON.stringify(data));
    }
  }

  private setupFirestoreListeners() {
    if (!isFirebaseConfigured || !db) return;

    // Clean up old listeners
    this.unsubscribers.forEach(unsub => unsub());
    this.unsubscribers = [];

    // 1. Projects snapshot listener
    const projectsRef = collection(db, 'projects');
    const projectsUnsub = onSnapshot(projectsRef, (snapshot) => {
      const projs: Project[] = [];
      snapshot.forEach(docSnap => {
        projs.push({ id: docSnap.id, ...docSnap.data() } as Project);
      });
      this.projects = projs.length > 0 ? projs : [...DEFAULT_PROJECTS];
      this.notify();
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'projects');
    });
    this.unsubscribers.push(projectsUnsub);

    // Only set up messages and logs listeners if the user is authenticated as an admin/supervisor
    if (checkIfAdmin(this.currentUser)) {
      // 2. Messages snapshot listener
      const messagesRef = collection(db, 'messages');
      const messagesQuery = query(messagesRef, orderBy('createdAt', 'desc'));
      const messagesUnsub = onSnapshot(messagesQuery, (snapshot) => {
        const msgs: ContactMessage[] = [];
        snapshot.forEach(docSnap => {
          msgs.push({ id: docSnap.id, ...docSnap.data() } as ContactMessage);
        });
        this.messages = msgs.length > 0 ? msgs : [...DEFAULT_MESSAGES];
        this.notify();
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, 'messages');
      });
      this.unsubscribers.push(messagesUnsub);

      // 3. System Logs snapshot listener
      const logsRef = collection(db, 'logs');
      const logsQuery = query(logsRef, orderBy('timestamp', 'desc'));
      const logsUnsub = onSnapshot(logsQuery, (snapshot) => {
        const systemLogs: SystemLog[] = [];
        snapshot.forEach(docSnap => {
          systemLogs.push({ id: docSnap.id, ...docSnap.data() } as SystemLog);
        });
        this.logs = systemLogs.length > 0 ? systemLogs : [...DEFAULT_LOGS];
        this.notify();
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, 'logs');
      });
      this.unsubscribers.push(logsUnsub);
    } else {
      // Clear out secure supervisor lists for guest users
      this.messages = [];
      this.logs = [];
    }
  }

  // AUTH OPERATORS
  public async loginWithGoogle(): Promise<any> {
    if (isFirebaseConfigured && auth) {
      const provider = new GoogleAuthProvider();
      const credentials = await signInWithPopup(auth, provider);
      this.currentUser = credentials.user;
      this.notify();
      return credentials.user;
    } else {
      // Simulate login for dev fallback profile
      const mockUser = { email: "craxstech@gmail.com", uid: "mock-supervisor-1" };
      this.currentUser = mockUser;
      sessionStorage.setItem('aura_mock_user', JSON.stringify(mockUser));
      
      this.logLocalAction("AUTHORIZED_SUPERVISOR_SESSION", mockUser.email, "Mock system authenticated via local sandbox fallback.");
      this.notify();
      return mockUser;
    }
  }

  public async logout() {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
      this.currentUser = null;
      this.notify();
    } else {
      const email = this.currentUser?.email || "UNKNOWN";
      this.currentUser = null;
      sessionStorage.removeItem('aura_mock_user');
      this.logLocalAction("TERMINATED_SUPERVISOR_SESSION", email, "Mock operator logged out from sandbox.");
      this.notify();
    }
  }

  // PROJECTS WRITES
  public async saveProject(payload: Partial<Project>): Promise<void> {
    const isEditing = !!payload.id;
    const documentId = payload.id || `proj-${Date.now()}`;
    const cleanPayload = {
      ...payload,
      id: documentId,
    };

    if (isFirebaseConfigured && db) {
      try {
        const docRef = doc(db, 'projects', documentId);
        await setDoc(docRef, cleanPayload, { merge: true });
        
        // Save action in log
        await this.createSystemLog(
          isEditing ? "MODIFY_PORTFOLIO_PROJECT" : "PROVISION_PORTFOLIO_PROJECT",
          `Project nodes affected: ${payload.title || documentId}`
        );
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, `projects/${documentId}`);
      }
    } else {
      // Local Database fallback path
      if (isEditing) {
        this.projects = this.projects.map(p => p.id === payload.id ? { ...p, ...cleanPayload } as Project : p);
      } else {
        this.projects.push(cleanPayload as Project);
      }
      this.saveLocalItem('aura_projects', this.projects);
      
      this.logLocalAction(
        isEditing ? "MODIFY_PORTFOLIO_PROJECT" : "PROVISION_PORTFOLIO_PROJECT",
        this.currentUser?.email || "GUEST_OPERATOR",
        `Local mock update: ${payload.title}`
      );
      this.notify();
    }
  }

  public async deleteProject(id: string): Promise<void> {
    if (isFirebaseConfigured && db) {
      try {
        await deleteDoc(doc(db, 'projects', id));
        await this.createSystemLog("TERMINATE_PORTFOLIO_PROJECT", `Project node destroyed: ${id}`);
      } catch (e) {
        handleFirestoreError(e, OperationType.DELETE, `projects/${id}`);
      }
    } else {
      const targetTitle = this.projects.find(p => p.id === id)?.title || id;
      this.projects = this.projects.filter(p => p.id !== id);
      this.saveLocalItem('aura_projects', this.projects);
      
      this.logLocalAction(
        "TERMINATE_PORTFOLIO_PROJECT",
        this.currentUser?.email || "GUEST_OPERATOR",
        `Local mock removal: ${targetTitle}`
      );
      this.notify();
    }
  }

  // MESSAGES INQUIRY WRITES
  public async submitInquiry(name: string, email: string, subject: string, message: string): Promise<void> {
    const documentId = `msg-${Date.now()}`;
    const payload: ContactMessage = {
      id: documentId,
      name,
      email,
      subject,
      message,
      createdAt: Date.now(),
      status: 'unread'
    };

    if (isFirebaseConfigured && db) {
      try {
        await setDoc(doc(db, 'messages', documentId), payload);
      } catch (e) {
        handleFirestoreError(e, OperationType.CREATE, `messages/${documentId}`);
      }
    } else {
      this.messages.push(payload);
      this.saveLocalItem('aura_messages', this.messages);
      this.notify();
    }
  }

  public async updateMessageStatus(id: string, nextStatus: 'unread' | 'read'): Promise<void> {
    if (isFirebaseConfigured && db) {
      try {
        const docRef = doc(db, 'messages', id);
        await updateDoc(docRef, { status: nextStatus });
        await this.createSystemLog("ACTION_MESSAGE_MARK_STATUS", `Message state set to [${nextStatus}] for ID: ${id}`);
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, `messages/${id}`);
      }
    } else {
      this.messages = this.messages.map(m => m.id === id ? { ...m, status: nextStatus } : m);
      this.saveLocalItem('aura_messages', this.messages);
      
      this.logLocalAction(
        "ACTION_MESSAGE_MARK_STATUS",
        this.currentUser?.email || "GUEST_OPERATOR",
        `Message ID: ${id} set to status [${nextStatus}]`
      );
      this.notify();
    }
  }

  // SYSTEM LOG CREATOR
  private async createSystemLog(action: string, details: string) {
    if (!isFirebaseConfigured || !db) return;
    const logId = `log-${Date.now()}`;
    const userEmail = this.currentUser?.email || "UNKNOWN";
    const logVal: SystemLog = {
      id: logId,
      timestamp: Date.now(),
      action,
      userEmail,
      details
    };
    try {
      await setDoc(doc(db, 'logs', logId), logVal);
    } catch (e) {
      console.error("Failed to commit system log node", e);
    }
  }

  private logLocalAction(action: string, userEmail: string, details?: string) {
    const logVal: SystemLog = {
      id: `log-${Date.now()}`,
      timestamp: Date.now(),
      action,
      userEmail,
      details
    };
    this.logs.unshift(logVal);
    this.saveLocalItem('aura_logs', this.logs);
  }
}

export const stateStore = new StateStore();
