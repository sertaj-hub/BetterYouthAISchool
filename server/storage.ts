import { 
  type User, type InsertUser,
  type Participant, type InsertParticipant,
  type Programme, type InsertProgramme,
  type Resource, type InsertResource,
  type ProgressEntry, type InsertProgressEntry
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Participants
  getParticipants(): Promise<Participant[]>;
  getParticipant(id: string): Promise<Participant | undefined>;
  createParticipant(participant: InsertParticipant): Promise<Participant>;
  updateParticipant(id: string, participant: Partial<InsertParticipant>): Promise<Participant | undefined>;
  deleteParticipant(id: string): Promise<boolean>;
  
  // Programmes
  getProgrammes(): Promise<Programme[]>;
  getProgramme(id: string): Promise<Programme | undefined>;
  createProgramme(programme: InsertProgramme): Promise<Programme>;
  updateProgramme(id: string, programme: Partial<InsertProgramme>): Promise<Programme | undefined>;
  deleteProgramme(id: string): Promise<boolean>;
  
  // Resources
  getResources(): Promise<Resource[]>;
  getResource(id: string): Promise<Resource | undefined>;
  createResource(resource: InsertResource): Promise<Resource>;
  updateResource(id: string, resource: Partial<InsertResource>): Promise<Resource | undefined>;
  deleteResource(id: string): Promise<boolean>;
  
  // Progress Entries
  getProgressEntries(participantId?: string): Promise<ProgressEntry[]>;
  createProgressEntry(entry: InsertProgressEntry): Promise<ProgressEntry>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private participants: Map<string, Participant>;
  private programmes: Map<string, Programme>;
  private resources: Map<string, Resource>;
  private progressEntries: Map<string, ProgressEntry>;

  constructor() {
    this.users = new Map();
    this.participants = new Map();
    this.programmes = new Map();
    this.resources = new Map();
    this.progressEntries = new Map();
    
    // Seed with sample data
    this.seedData();
  }

  private seedData() {
    // Sample programmes
    const programmes: Programme[] = [
      { id: "prog-1", name: "Digital Arts Foundation", description: "Learn digital illustration, graphic design, and creative software fundamentals", category: "digital-art", duration: "8 weeks", participantCount: 24, status: "active" },
      { id: "prog-2", name: "Music Production Lab", description: "Introduction to music production, beat-making, and audio engineering", category: "music", duration: "10 weeks", participantCount: 18, status: "active" },
      { id: "prog-3", name: "Video Storytelling", description: "Master video editing, cinematography, and visual storytelling techniques", category: "video", duration: "6 weeks", participantCount: 15, status: "active" },
      { id: "prog-4", name: "Creative Coding", description: "Learn to code creative applications, games, and interactive experiences", category: "coding", duration: "12 weeks", participantCount: 20, status: "upcoming" },
    ];
    programmes.forEach(p => this.programmes.set(p.id, p));

    // Sample participants
    const participants: Participant[] = [
      { id: "part-1", firstName: "Maya", lastName: "Johnson", email: "maya.j@email.com", age: 16, status: "active", programmeId: "prog-1", progressPercent: 75, joinedAt: "2025-01-15" },
      { id: "part-2", firstName: "James", lastName: "Williams", email: "james.w@email.com", age: 17, status: "active", programmeId: "prog-2", progressPercent: 60, joinedAt: "2025-01-10" },
      { id: "part-3", firstName: "Aisha", lastName: "Patel", email: "aisha.p@email.com", age: 15, status: "active", programmeId: "prog-1", progressPercent: 90, joinedAt: "2024-12-01" },
      { id: "part-4", firstName: "Liam", lastName: "Chen", email: "liam.c@email.com", age: 18, status: "active", programmeId: "prog-3", progressPercent: 45, joinedAt: "2025-01-20" },
      { id: "part-5", firstName: "Sophie", lastName: "Brown", email: "sophie.b@email.com", age: 16, status: "graduated", programmeId: "prog-2", progressPercent: 100, joinedAt: "2024-09-01" },
      { id: "part-6", firstName: "Kwame", lastName: "Asante", email: "kwame.a@email.com", age: 17, status: "active", programmeId: "prog-1", progressPercent: 30, joinedAt: "2025-01-25" },
    ];
    participants.forEach(p => this.participants.set(p.id, p));

    // Sample resources
    const resources: Resource[] = [
      { id: "res-1", title: "Getting Started with Figma", description: "Complete beginner's guide to the Figma design tool", type: "guide", category: "digital-art", url: "https://figma.com/learn", isFeatured: true },
      { id: "res-2", title: "Ableton Live Basics", description: "Introduction to music production with Ableton Live", type: "tutorial", category: "music", url: "https://ableton.com/learn", isFeatured: true },
      { id: "res-3", title: "Video Editing Templates", description: "Free templates for video projects and transitions", type: "template", category: "video", url: null, isFeatured: false },
      { id: "res-4", title: "AI Tools for Creatives", description: "Safe and responsible use of AI in creative work", type: "guide", category: "digital-art", url: null, isFeatured: true },
      { id: "res-5", title: "Scratch Programming", description: "Visual programming for beginners", type: "tool", category: "coding", url: "https://scratch.mit.edu", isFeatured: false },
      { id: "res-6", title: "Color Theory Fundamentals", description: "Understanding color in design and art", type: "tutorial", category: "digital-art", url: null, isFeatured: false },
    ];
    resources.forEach(r => this.resources.set(r.id, r));

    // Sample progress entries
    const progressEntries: ProgressEntry[] = [
      { id: "prog-entry-1", participantId: "part-1", milestone: "Completed first digital illustration", notes: "Excellent use of color and composition", achievedAt: "2025-01-20" },
      { id: "prog-entry-2", participantId: "part-1", milestone: "Mastered layer management", notes: null, achievedAt: "2025-01-25" },
      { id: "prog-entry-3", participantId: "part-2", milestone: "Created first beat", notes: "Shows great rhythm and creativity", achievedAt: "2025-01-18" },
      { id: "prog-entry-4", participantId: "part-3", milestone: "Portfolio review passed", notes: "Outstanding work, ready for graduation", achievedAt: "2025-01-28" },
    ];
    progressEntries.forEach(e => this.progressEntries.set(e.id, e));
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Participants
  async getParticipants(): Promise<Participant[]> {
    return Array.from(this.participants.values());
  }

  async getParticipant(id: string): Promise<Participant | undefined> {
    return this.participants.get(id);
  }

  async createParticipant(insertParticipant: InsertParticipant): Promise<Participant> {
    const id = randomUUID();
    const participant: Participant = { 
      id,
      firstName: insertParticipant.firstName,
      lastName: insertParticipant.lastName,
      email: insertParticipant.email,
      age: insertParticipant.age,
      status: insertParticipant.status ?? "active",
      programmeId: insertParticipant.programmeId ?? null,
      progressPercent: insertParticipant.progressPercent ?? 0,
      joinedAt: insertParticipant.joinedAt,
    };
    this.participants.set(id, participant);
    return participant;
  }

  async updateParticipant(id: string, updates: Partial<InsertParticipant>): Promise<Participant | undefined> {
    const existing = this.participants.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates };
    this.participants.set(id, updated);
    return updated;
  }

  async deleteParticipant(id: string): Promise<boolean> {
    return this.participants.delete(id);
  }

  // Programmes
  async getProgrammes(): Promise<Programme[]> {
    return Array.from(this.programmes.values());
  }

  async getProgramme(id: string): Promise<Programme | undefined> {
    return this.programmes.get(id);
  }

  async createProgramme(insertProgramme: InsertProgramme): Promise<Programme> {
    const id = randomUUID();
    const programme: Programme = { 
      id,
      name: insertProgramme.name,
      description: insertProgramme.description,
      category: insertProgramme.category,
      duration: insertProgramme.duration,
      status: insertProgramme.status ?? "upcoming",
      participantCount: insertProgramme.participantCount ?? 0,
    };
    this.programmes.set(id, programme);
    return programme;
  }

  async updateProgramme(id: string, updates: Partial<InsertProgramme>): Promise<Programme | undefined> {
    const existing = this.programmes.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates };
    this.programmes.set(id, updated);
    return updated;
  }

  async deleteProgramme(id: string): Promise<boolean> {
    return this.programmes.delete(id);
  }

  // Resources
  async getResources(): Promise<Resource[]> {
    return Array.from(this.resources.values());
  }

  async getResource(id: string): Promise<Resource | undefined> {
    return this.resources.get(id);
  }

  async createResource(insertResource: InsertResource): Promise<Resource> {
    const id = randomUUID();
    const resource: Resource = { 
      id,
      title: insertResource.title,
      description: insertResource.description,
      type: insertResource.type,
      category: insertResource.category,
      url: insertResource.url ?? null,
      isFeatured: insertResource.isFeatured ?? false,
    };
    this.resources.set(id, resource);
    return resource;
  }

  async updateResource(id: string, updates: Partial<InsertResource>): Promise<Resource | undefined> {
    const existing = this.resources.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates };
    this.resources.set(id, updated);
    return updated;
  }

  async deleteResource(id: string): Promise<boolean> {
    return this.resources.delete(id);
  }

  // Progress Entries
  async getProgressEntries(participantId?: string): Promise<ProgressEntry[]> {
    const entries = Array.from(this.progressEntries.values());
    if (participantId) {
      return entries.filter(e => e.participantId === participantId);
    }
    return entries;
  }

  async createProgressEntry(insertEntry: InsertProgressEntry): Promise<ProgressEntry> {
    const id = randomUUID();
    const entry: ProgressEntry = { 
      id,
      participantId: insertEntry.participantId,
      milestone: insertEntry.milestone,
      notes: insertEntry.notes ?? null,
      achievedAt: insertEntry.achievedAt,
    };
    this.progressEntries.set(id, entry);
    return entry;
  }
}

export const storage = new MemStorage();
