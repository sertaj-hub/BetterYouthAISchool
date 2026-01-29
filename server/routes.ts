import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertParticipantSchema, insertProgrammeSchema, insertResourceSchema, insertProgressEntrySchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Participants API
  app.get("/api/participants", async (req, res) => {
    try {
      const participants = await storage.getParticipants();
      res.json(participants);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch participants" });
    }
  });

  app.get("/api/participants/:id", async (req, res) => {
    try {
      const participant = await storage.getParticipant(req.params.id);
      if (!participant) {
        return res.status(404).json({ error: "Participant not found" });
      }
      res.json(participant);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch participant" });
    }
  });

  app.post("/api/participants", async (req, res) => {
    try {
      const parsed = insertParticipantSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid participant data", details: parsed.error.errors });
      }
      const participant = await storage.createParticipant(parsed.data);
      res.status(201).json(participant);
    } catch (error) {
      res.status(500).json({ error: "Failed to create participant" });
    }
  });

  app.patch("/api/participants/:id", async (req, res) => {
    try {
      const participant = await storage.updateParticipant(req.params.id, req.body);
      if (!participant) {
        return res.status(404).json({ error: "Participant not found" });
      }
      res.json(participant);
    } catch (error) {
      res.status(500).json({ error: "Failed to update participant" });
    }
  });

  app.delete("/api/participants/:id", async (req, res) => {
    try {
      const success = await storage.deleteParticipant(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Participant not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete participant" });
    }
  });

  // Programmes API
  app.get("/api/programmes", async (req, res) => {
    try {
      const programmes = await storage.getProgrammes();
      res.json(programmes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch programmes" });
    }
  });

  app.get("/api/programmes/:id", async (req, res) => {
    try {
      const programme = await storage.getProgramme(req.params.id);
      if (!programme) {
        return res.status(404).json({ error: "Programme not found" });
      }
      res.json(programme);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch programme" });
    }
  });

  app.post("/api/programmes", async (req, res) => {
    try {
      const parsed = insertProgrammeSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid programme data", details: parsed.error.errors });
      }
      const programme = await storage.createProgramme(parsed.data);
      res.status(201).json(programme);
    } catch (error) {
      res.status(500).json({ error: "Failed to create programme" });
    }
  });

  app.patch("/api/programmes/:id", async (req, res) => {
    try {
      const programme = await storage.updateProgramme(req.params.id, req.body);
      if (!programme) {
        return res.status(404).json({ error: "Programme not found" });
      }
      res.json(programme);
    } catch (error) {
      res.status(500).json({ error: "Failed to update programme" });
    }
  });

  app.delete("/api/programmes/:id", async (req, res) => {
    try {
      const success = await storage.deleteProgramme(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Programme not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete programme" });
    }
  });

  // Resources API
  app.get("/api/resources", async (req, res) => {
    try {
      const resources = await storage.getResources();
      res.json(resources);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch resources" });
    }
  });

  app.get("/api/resources/:id", async (req, res) => {
    try {
      const resource = await storage.getResource(req.params.id);
      if (!resource) {
        return res.status(404).json({ error: "Resource not found" });
      }
      res.json(resource);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch resource" });
    }
  });

  app.post("/api/resources", async (req, res) => {
    try {
      const parsed = insertResourceSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid resource data", details: parsed.error.errors });
      }
      const resource = await storage.createResource(parsed.data);
      res.status(201).json(resource);
    } catch (error) {
      res.status(500).json({ error: "Failed to create resource" });
    }
  });

  app.patch("/api/resources/:id", async (req, res) => {
    try {
      const resource = await storage.updateResource(req.params.id, req.body);
      if (!resource) {
        return res.status(404).json({ error: "Resource not found" });
      }
      res.json(resource);
    } catch (error) {
      res.status(500).json({ error: "Failed to update resource" });
    }
  });

  app.delete("/api/resources/:id", async (req, res) => {
    try {
      const success = await storage.deleteResource(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Resource not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete resource" });
    }
  });

  // Progress Entries API
  app.get("/api/progress", async (req, res) => {
    try {
      const participantId = req.query.participantId as string | undefined;
      const entries = await storage.getProgressEntries(participantId);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch progress entries" });
    }
  });

  app.post("/api/progress", async (req, res) => {
    try {
      const parsed = insertProgressEntrySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid progress entry data", details: parsed.error.errors });
      }
      const entry = await storage.createProgressEntry(parsed.data);
      res.status(201).json(entry);
    } catch (error) {
      res.status(500).json({ error: "Failed to create progress entry" });
    }
  });

  return httpServer;
}
