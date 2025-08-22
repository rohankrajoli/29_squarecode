import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { startScanSchema } from "@shared/schema";
import { AuditEngine } from "./services/audit-engine";

export async function registerRoutes(app: Express): Promise<Server> {
  const auditEngine = new AuditEngine(storage);

  // Start a new audit scan
  app.post("/api/scans", async (req, res) => {
    try {
      const scanData = startScanSchema.parse(req.body);
      const scan = await storage.createAuditScan(scanData);
      
      // Start the audit process asynchronously
      auditEngine.startAudit(scan.id).catch(console.error);
      
      res.json(scan);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Get scan details
  app.get("/api/scans/:id", async (req, res) => {
    try {
      const scan = await storage.getAuditScan(req.params.id);
      if (!scan) {
        return res.status(404).json({ message: "Scan not found" });
      }
      res.json(scan);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get scan progress
  app.get("/api/scans/:id/progress", async (req, res) => {
    try {
      const progress = await storage.getScanProgress(req.params.id);
      if (!progress) {
        return res.status(404).json({ message: "Scan progress not found" });
      }
      res.json(progress);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // List recent scans
  app.get("/api/scans", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const scans = await storage.listAuditScans(limit);
      res.json(scans);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Export scan results
  app.get("/api/scans/:id/export/:format", async (req, res) => {
    try {
      const scan = await storage.getAuditScan(req.params.id);
      if (!scan) {
        return res.status(404).json({ message: "Scan not found" });
      }

      const format = req.params.format;
      if (format === 'json') {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename="audit-${scan.id}.json"`);
        res.json(scan);
      } else {
        res.status(400).json({ message: "Unsupported export format" });
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
