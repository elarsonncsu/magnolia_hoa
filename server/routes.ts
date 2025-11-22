import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import * as ai from "./ai";
import { insertRequestSchema, insertViolationSchema, insertArcRequestSchema, insertAnnouncementSchema, insertDocumentSchema, insertCommentSchema } from "@shared/schema";
import { z } from "zod";

// Client-side schemas (only fields sent by the client)
const clientRequestSchema = insertRequestSchema.pick({ title: true, description: true, type: true });
const clientArcRequestSchema = insertArcRequestSchema.pick({ title: true, description: true });
const clientViolationSchema = insertViolationSchema.pick({ title: true, description: true, unitId: true, userId: true });

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Helper to get user ID from both OIDC and local auth sessions
  const getUserId = (req: any): string | null => {
    if (req.user?.type === "local") {
      return req.user.id;
    } else if (req.user?.claims?.sub) {
      return req.user.claims.sub;
    }
    return null;
  };

  // Auth routes
  app.get('/api/auth/user', async (req: any, res) => {
    try {
      // Allow unauthenticated access - return null if not logged in
      if (!req.isAuthenticated()) {
        return res.json(null);
      }

      const userId = getUserId(req);
      if (!userId) {
        return res.json(null);
      }

      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Helper function to get user's community
  const getUserCommunity = async (userId: string) => {
    const user = await storage.getUser(userId);
    if (!user || !user.communityId) {
      throw new Error("User not assigned to a community");
    }
    return user.communityId;
  };

  // Admin Stats
  app.get("/api/admin/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req)!;
      const user = await storage.getUser(userId);
      
      if (user?.role !== "admin") {
        return res.status(403).json({ message: "Forbidden" });
      }

      const communityId = await getUserCommunity(userId);
      const requests = await storage.getRequestsByCommunity(communityId);
      const violations = await storage.getViolationsByCommunity(communityId);
      const arcRequests = await storage.getArcRequestsByCommunity(communityId);

      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      res.json({
        totalRequests: requests.length,
        pendingRequests: requests.filter(r => r.status === "submitted" || r.status === "in_progress").length,
        openViolations: violations.filter(v => v.status === "open").length,
        pendingArc: arcRequests.filter(a => a.status === "pending").length,
        recentActivity: requests.filter(r => r.createdAt && new Date(r.createdAt) > weekAgo).length,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Admin Inbox (all requests)
  app.get("/api/admin/requests", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req)!;
      const user = await storage.getUser(userId);
      
      if (user?.role !== "admin") {
        return res.status(403).json({ message: "Forbidden" });
      }

      const communityId = await getUserCommunity(userId);
      const requests = await storage.getRequestsByCommunity(communityId);
      
      // Note: In a real app, we'd use joins to get user and unit info
      // For MVP, frontend will handle displaying user info from auth
      res.json(requests);
    } catch (error) {
      console.error("Error fetching requests:", error);
      res.status(500).json({ message: "Failed to fetch requests" });
    }
  });

  // Admin Violations
  app.get("/api/admin/violations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req)!;
      const user = await storage.getUser(userId);
      
      if (user?.role !== "admin") {
        return res.status(403).json({ message: "Forbidden" });
      }

      const communityId = await getUserCommunity(userId);
      const violations = await storage.getViolationsByCommunity(communityId);
      res.json(violations);
    } catch (error) {
      console.error("Error fetching violations:", error);
      res.status(500).json({ message: "Failed to fetch violations" });
    }
  });

  app.post("/api/admin/violations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req)!;
      const user = await storage.getUser(userId);
      
      if (user?.role !== "admin") {
        return res.status(403).json({ message: "Forbidden" });
      }

      const communityId = await getUserCommunity(userId);
      // Validate client-sent fields (admin provides title, description, userId, unitId)
      const parsed = clientViolationSchema.parse(req.body);
      
      const violation = await storage.createViolation({
        title: parsed.title,
        description: parsed.description,
        userId: parsed.userId,
        unitId: parsed.unitId,
        communityId,
      });

      res.json(violation);
    } catch (error) {
      console.error("Error creating violation:", error);
      res.status(500).json({ message: "Failed to create violation" });
    }
  });

  // Admin ARC
  app.get("/api/admin/arc", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req)!;
      const user = await storage.getUser(userId);
      
      if (user?.role !== "admin") {
        return res.status(403).json({ message: "Forbidden" });
      }

      const communityId = await getUserCommunity(userId);
      const arcRequests = await storage.getArcRequestsByCommunity(communityId);
      res.json(arcRequests);
    } catch (error) {
      console.error("Error fetching ARC requests:", error);
      res.status(500).json({ message: "Failed to fetch ARC requests" });
    }
  });

  // Admin Announcements
  app.post("/api/admin/announcements", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req)!;
      const user = await storage.getUser(userId);
      
      if (user?.role !== "admin") {
        return res.status(403).json({ message: "Forbidden" });
      }

      const communityId = await getUserCommunity(userId);
      const parsed = insertAnnouncementSchema.parse(req.body);
      
      const announcement = await storage.createAnnouncement({
        ...parsed,
        communityId,
        authorId: userId,
      });

      res.json(announcement);
    } catch (error) {
      console.error("Error creating announcement:", error);
      res.status(500).json({ message: "Failed to create announcement" });
    }
  });

  // Admin Documents
  app.post("/api/admin/documents", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req)!;
      const user = await storage.getUser(userId);
      
      if (user?.role !== "admin") {
        return res.status(403).json({ message: "Forbidden" });
      }

      const communityId = await getUserCommunity(userId);
      const parsed = insertDocumentSchema.parse(req.body);
      
      // Note: In a real app, we'd handle actual file upload here
      // For MVP, we're using placeholder file URLs
      const document = await storage.createDocument({
        ...parsed,
        communityId,
        fileUrl: `/uploads/documents/${Date.now()}-${parsed.fileName}`,
      });

      res.json(document);
    } catch (error) {
      console.error("Error uploading document:", error);
      res.status(500).json({ message: "Failed to upload document" });
    }
  });

  // Admin Units/Directory
  app.get("/api/admin/units", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req)!;
      const user = await storage.getUser(userId);
      
      if (user?.role !== "admin") {
        return res.status(403).json({ message: "Forbidden" });
      }

      const communityId = await getUserCommunity(userId);
      const units = await storage.getUnitsByCommunity(communityId);
      res.json(units);
    } catch (error) {
      console.error("Error fetching units:", error);
      res.status(500).json({ message: "Failed to fetch units" });
    }
  });

  // Admin Community Settings
  app.get("/api/admin/community", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req)!;
      const user = await storage.getUser(userId);
      
      if (user?.role !== "admin") {
        return res.status(403).json({ message: "Forbidden" });
      }

      const communityId = await getUserCommunity(userId);
      const community = await storage.getCommunity(communityId);
      res.json(community);
    } catch (error) {
      console.error("Error fetching community:", error);
      res.status(500).json({ message: "Failed to fetch community" });
    }
  });

  app.patch("/api/admin/community", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req)!;
      const user = await storage.getUser(userId);
      
      if (user?.role !== "admin") {
        return res.status(403).json({ message: "Forbidden" });
      }

      const communityId = await getUserCommunity(userId);
      const community = await storage.updateCommunity(communityId, req.body);
      res.json(community);
    } catch (error) {
      console.error("Error updating community:", error);
      res.status(500).json({ message: "Failed to update community" });
    }
  });

  // Resident Requests
  app.get("/api/requests", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req)!;
      const requests = await storage.getRequestsByUser(userId);
      res.json(requests);
    } catch (error) {
      console.error("Error fetching requests:", error);
      res.status(500).json({ message: "Failed to fetch requests" });
    }
  });

  app.post("/api/requests", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req)!;
      const user = await storage.getUser(userId);
      const communityId = await getUserCommunity(userId);
      
      // Only validate client-sent fields
      const parsed = clientRequestSchema.parse(req.body);
      
      // Use AI to classify if type is not provided or is "other"
      let type = parsed.type;
      if (!type || type === "other") {
        type = await ai.classifyRequest(parsed.title, parsed.description);
      }
      
      const request = await storage.createRequest({
        title: parsed.title,
        description: parsed.description,
        type,
        communityId,
        userId,
        unitId: null, // TODO: Look up user's unit from units table
      });

      res.json(request);
    } catch (error) {
      console.error("Error creating request:", error);
      res.status(500).json({ message: "Failed to create request" });
    }
  });

  // Resident Violations
  app.get("/api/violations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req)!;
      const violations = await storage.getViolationsByUser(userId);
      res.json(violations);
    } catch (error) {
      console.error("Error fetching violations:", error);
      res.status(500).json({ message: "Failed to fetch violations" });
    }
  });

  // Resident ARC
  app.get("/api/arc", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req)!;
      const arcRequests = await storage.getArcRequestsByUser(userId);
      res.json(arcRequests);
    } catch (error) {
      console.error("Error fetching ARC requests:", error);
      res.status(500).json({ message: "Failed to fetch ARC requests" });
    }
  });

  app.post("/api/arc", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req)!;
      const user = await storage.getUser(userId);
      const communityId = await getUserCommunity(userId);
      
      // Only validate client-sent fields
      const parsed = clientArcRequestSchema.parse(req.body);
      
      const arcRequest = await storage.createArcRequest({
        title: parsed.title,
        description: parsed.description,
        communityId,
        userId,
        unitId: null, // TODO: Look up user's unit from units table
      });

      res.json(arcRequest);
    } catch (error) {
      console.error("Error creating ARC request:", error);
      res.status(500).json({ message: "Failed to create ARC request" });
    }
  });

  // Announcements (shared between admin and residents)
  app.get("/api/announcements", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req)!;
      const communityId = await getUserCommunity(userId);
      const announcements = await storage.getAnnouncementsByCommunity(communityId);
      res.json(announcements);
    } catch (error) {
      console.error("Error fetching announcements:", error);
      res.status(500).json({ message: "Failed to fetch announcements" });
    }
  });

  // Documents (shared between admin and residents)
  app.get("/api/documents", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req)!;
      const communityId = await getUserCommunity(userId);
      const documents = await storage.getDocumentsByCommunity(communityId);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  // Comments
  app.get("/api/comments", isAuthenticated, async (req: any, res) => {
    try {
      const { entityType, entityId } = req.query;
      
      if (!entityType || !entityId) {
        return res.status(400).json({ message: "entityType and entityId are required" });
      }

      const comments = await storage.getCommentsByEntity(
        entityType as string,
        entityId as string
      );
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  app.post("/api/comments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req)!;
      const parsed = insertCommentSchema.parse(req.body);
      
      const comment = await storage.createComment({
        ...parsed,
        userId,
      });

      res.json(comment);
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  // AI Routes
  app.post("/api/ai/draft-violation", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req)!;
      const user = await storage.getUser(userId);
      
      if (user?.role !== "admin") {
        return res.status(403).json({ message: "Forbidden" });
      }

      const { prompt } = req.body;
      if (!prompt) {
        return res.status(400).json({ message: "Prompt is required" });
      }

      const draft = await ai.draftViolationLetter(prompt);
      res.json({ draft });
    } catch (error) {
      console.error("Error drafting violation:", error);
      res.status(500).json({ message: "Failed to draft violation letter" });
    }
  });

  app.post("/api/ai/draft-announcement", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req)!;
      const user = await storage.getUser(userId);
      
      if (user?.role !== "admin") {
        return res.status(403).json({ message: "Forbidden" });
      }

      const { prompt } = req.body;
      if (!prompt) {
        return res.status(400).json({ message: "Prompt is required" });
      }

      const draft = await ai.draftAnnouncement(prompt);
      res.json({ draft });
    } catch (error) {
      console.error("Error drafting announcement:", error);
      res.status(500).json({ message: "Failed to draft announcement" });
    }
  });

  app.post("/api/ai/explain-rule", isAuthenticated, async (req: any, res) => {
    try {
      const { question } = req.body;
      if (!question) {
        return res.status(400).json({ message: "Question is required" });
      }

      const explanation = await ai.explainRule(question);
      res.json({ explanation });
    } catch (error) {
      console.error("Error explaining rule:", error);
      res.status(500).json({ message: "Failed to explain rule" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
