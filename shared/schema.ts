import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const auditScans = pgTable("audit_scans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  url: text("url").notNull(),
  status: text("status").notNull().default('pending'), // 'pending' | 'running' | 'completed' | 'failed'
  progress: integer("progress").notNull().default(0), // 0-100
  scores: jsonb("scores").$type<{
    security: number;
    performance: number;
    seo: number;
    accessibility: number;
    overall: number;
  }>(),
  issues: jsonb("issues").$type<AuditIssue[]>().default([]),
  scanDuration: integer("scan_duration"), // in milliseconds
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const insertAuditScanSchema = createInsertSchema(auditScans).omit({
  id: true,
  createdAt: true,
  completedAt: true,
  status: true,
  progress: true,
  scores: true,
  issues: true,
  scanDuration: true,
});

export const startScanSchema = insertAuditScanSchema.pick({
  url: true,
});

export type InsertAuditScan = z.infer<typeof insertAuditScanSchema>;
export type StartScanRequest = z.infer<typeof startScanSchema>;
export type AuditScan = typeof auditScans.$inferSelect;

export interface AuditIssue {
  id: string;
  category: 'security' | 'performance' | 'seo' | 'accessibility';
  severity: 'critical' | 'medium' | 'low';
  title: string;
  description: string;
  evidence: string;
  recommendation: string;
  sampleCode?: string;
}

export interface ScanProgress {
  scanId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  currentStep: string;
  estimatedTimeRemaining?: number;
}
