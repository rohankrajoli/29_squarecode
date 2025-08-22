import { type AuditScan, type InsertAuditScan, type ScanProgress, type AuditIssue } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Audit Scan operations
  createAuditScan(scan: InsertAuditScan): Promise<AuditScan>;
  getAuditScan(id: string): Promise<AuditScan | undefined>;
  updateAuditScan(id: string, updates: Partial<AuditScan>): Promise<AuditScan | undefined>;
  listAuditScans(limit?: number): Promise<AuditScan[]>;
  
  // Progress tracking
  updateScanProgress(scanId: string, progress: number, status: string, currentStep: string): Promise<void>;
  getScanProgress(scanId: string): Promise<ScanProgress | undefined>;
}

export class MemStorage implements IStorage {
  private auditScans: Map<string, AuditScan>;
  private scanProgress: Map<string, ScanProgress>;

  constructor() {
    this.auditScans = new Map();
    this.scanProgress = new Map();
  }

  async createAuditScan(insertScan: InsertAuditScan): Promise<AuditScan> {
    const id = randomUUID();
    const scan: AuditScan = {
      ...insertScan,
      id,
      status: 'pending',
      progress: 0,
      scores: null,
      issues: [],
      scanDuration: null,
      createdAt: new Date(),
      completedAt: null,
    };
    this.auditScans.set(id, scan);
    
    // Initialize progress tracking
    this.scanProgress.set(id, {
      scanId: id,
      status: 'pending',
      progress: 0,
      currentStep: 'Initializing scan...',
    });
    
    return scan;
  }

  async getAuditScan(id: string): Promise<AuditScan | undefined> {
    return this.auditScans.get(id);
  }

  async updateAuditScan(id: string, updates: Partial<AuditScan>): Promise<AuditScan | undefined> {
    const existing = this.auditScans.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updates };
    this.auditScans.set(id, updated);
    return updated;
  }

  async listAuditScans(limit: number = 50): Promise<AuditScan[]> {
    const scans = Array.from(this.auditScans.values())
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
    return scans.slice(0, limit);
  }

  async updateScanProgress(scanId: string, progress: number, status: string, currentStep: string): Promise<void> {
    const existing = this.scanProgress.get(scanId);
    if (!existing) return;
    
    this.scanProgress.set(scanId, {
      ...existing,
      progress,
      status: status as any,
      currentStep,
    });
  }

  async getScanProgress(scanId: string): Promise<ScanProgress | undefined> {
    return this.scanProgress.get(scanId);
  }
}

export const storage = new MemStorage();
