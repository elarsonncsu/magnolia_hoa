import {
  users,
  communities,
  units,
  requests,
  violations,
  arcRequests,
  announcements,
  documents,
  comments,
  attachments,
  type User,
  type UpsertUser,
  type Community,
  type InsertCommunity,
  type Unit,
  type InsertUnit,
  type Request,
  type InsertRequest,
  type Violation,
  type InsertViolation,
  type ArcRequest,
  type InsertArcRequest,
  type Announcement,
  type InsertAnnouncement,
  type Document,
  type InsertDocument,
  type Comment,
  type InsertComment,
  type Attachment,
  type InsertAttachment,
  type RequestWithRelations,
  type ViolationWithRelations,
  type ArcRequestWithRelations,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Community operations
  getCommunity(id: string): Promise<Community | undefined>;
  getCommunities(): Promise<Community[]>;
  createCommunity(community: InsertCommunity): Promise<Community>;
  updateCommunity(id: string, data: Partial<InsertCommunity>): Promise<Community>;
  
  // Unit operations
  getUnitsByCommunity(communityId: string): Promise<Unit[]>;
  createUnit(unit: InsertUnit): Promise<Unit>;
  
  // Request operations
  getRequestsByUser(userId: string): Promise<RequestWithRelations[]>;
  getRequestsByCommunity(communityId: string): Promise<RequestWithRelations[]>;
  createRequest(request: InsertRequest): Promise<Request>;
  updateRequestStatus(id: string, status: string): Promise<Request>;
  
  // Violation operations
  getViolationsByUser(userId: string): Promise<ViolationWithRelations[]>;
  getViolationsByCommunity(communityId: string): Promise<ViolationWithRelations[]>;
  createViolation(violation: InsertViolation): Promise<Violation>;
  updateViolationStatus(id: string, status: string): Promise<Violation>;
  
  // ARC operations
  getArcRequestsByUser(userId: string): Promise<ArcRequestWithRelations[]>;
  getArcRequestsByCommunity(communityId: string): Promise<ArcRequestWithRelations[]>;
  createArcRequest(arcRequest: InsertArcRequest): Promise<ArcRequest>;
  updateArcRequestStatus(id: string, status: string, adminNotes?: string): Promise<ArcRequest>;
  
  // Announcement operations
  getAnnouncementsByCommunity(communityId: string): Promise<Announcement[]>;
  createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement>;
  
  // Document operations
  getDocumentsByCommunity(communityId: string): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;
  
  // Comment operations
  getCommentsByEntity(entityType: string, entityId: string): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  
  // Attachment operations
  getAttachmentsByEntity(entityType: string, entityId: string): Promise<Attachment[]>;
  createAttachment(attachment: InsertAttachment): Promise<Attachment>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Community operations
  async getCommunity(id: string): Promise<Community | undefined> {
    const [community] = await db.select().from(communities).where(eq(communities.id, id));
    return community;
  }

  async getCommunities(): Promise<Community[]> {
    return await db.select().from(communities);
  }

  async createCommunity(community: InsertCommunity): Promise<Community> {
    const [newCommunity] = await db.insert(communities).values(community).returning();
    return newCommunity;
  }

  async updateCommunity(id: string, data: Partial<InsertCommunity>): Promise<Community> {
    const [community] = await db
      .update(communities)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(communities.id, id))
      .returning();
    return community;
  }

  // Unit operations
  async getUnitsByCommunity(communityId: string): Promise<any[]> {
    const results = await db
      .select({
        unit: units,
        owner: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(units)
      .leftJoin(users, eq(units.ownerId, users.id))
      .where(eq(units.communityId, communityId));
    
    // Note: For tenant, we'd need another join. For MVP, we'll return null for tenant
    return results.map(r => ({
      ...r.unit,
      owner: r.owner && r.owner.id ? r.owner : null,
      tenant: null, // MVP: no tenant support yet
    }));
  }

  async createUnit(unit: InsertUnit): Promise<Unit> {
    const [newUnit] = await db.insert(units).values(unit).returning();
    return newUnit;
  }

  // Request operations
  async getRequestsByUser(userId: string): Promise<RequestWithRelations[]> {
    const results = await db
      .select({
        request: requests,
        user: users,
        unit: units,
      })
      .from(requests)
      .innerJoin(users, eq(requests.userId, users.id))
      .leftJoin(units, eq(requests.unitId, units.id))
      .where(eq(requests.userId, userId))
      .orderBy(desc(requests.createdAt));
    
    return results.map(r => ({
      ...r.request,
      user: r.user,
      unit: r.unit,
    }));
  }

  async getRequestsByCommunity(communityId: string): Promise<RequestWithRelations[]> {
    const results = await db
      .select({
        request: requests,
        user: users,
        unit: units,
      })
      .from(requests)
      .innerJoin(users, eq(requests.userId, users.id))
      .leftJoin(units, eq(requests.unitId, units.id))
      .where(eq(requests.communityId, communityId))
      .orderBy(desc(requests.createdAt));
    
    return results.map(r => ({
      ...r.request,
      user: r.user,
      unit: r.unit,
    }));
  }

  async createRequest(request: InsertRequest): Promise<Request> {
    const [newRequest] = await db.insert(requests).values(request).returning();
    return newRequest;
  }

  async updateRequestStatus(id: string, status: string): Promise<Request> {
    const [request] = await db
      .update(requests)
      .set({ status, updatedAt: new Date() })
      .where(eq(requests.id, id))
      .returning();
    return request;
  }

  // Violation operations
  async getViolationsByUser(userId: string): Promise<ViolationWithRelations[]> {
    const results = await db
      .select({
        violation: violations,
        user: users,
        unit: units,
      })
      .from(violations)
      .innerJoin(users, eq(violations.userId, users.id))
      .innerJoin(units, eq(violations.unitId, units.id))
      .where(eq(violations.userId, userId))
      .orderBy(desc(violations.createdAt));
    
    return results.map(r => ({
      ...r.violation,
      user: r.user,
      unit: r.unit,
    }));
  }

  async getViolationsByCommunity(communityId: string): Promise<ViolationWithRelations[]> {
    const results = await db
      .select({
        violation: violations,
        user: users,
        unit: units,
      })
      .from(violations)
      .innerJoin(users, eq(violations.userId, users.id))
      .innerJoin(units, eq(violations.unitId, units.id))
      .where(eq(violations.communityId, communityId))
      .orderBy(desc(violations.createdAt));
    
    return results.map(r => ({
      ...r.violation,
      user: r.user,
      unit: r.unit,
    }));
  }

  async createViolation(violation: InsertViolation): Promise<Violation> {
    const [newViolation] = await db.insert(violations).values(violation).returning();
    return newViolation;
  }

  async updateViolationStatus(id: string, status: string): Promise<Violation> {
    const [violation] = await db
      .update(violations)
      .set({ status, updatedAt: new Date() })
      .where(eq(violations.id, id))
      .returning();
    return violation;
  }

  // ARC operations
  async getArcRequestsByUser(userId: string): Promise<ArcRequestWithRelations[]> {
    const results = await db
      .select({
        arcRequest: arcRequests,
        user: users,
        unit: units,
      })
      .from(arcRequests)
      .innerJoin(users, eq(arcRequests.userId, users.id))
      .leftJoin(units, eq(arcRequests.unitId, units.id))
      .where(eq(arcRequests.userId, userId))
      .orderBy(desc(arcRequests.createdAt));
    
    return results.map(r => ({
      ...r.arcRequest,
      user: r.user,
      unit: r.unit,
    }));
  }

  async getArcRequestsByCommunity(communityId: string): Promise<ArcRequestWithRelations[]> {
    const results = await db
      .select({
        arcRequest: arcRequests,
        user: users,
        unit: units,
      })
      .from(arcRequests)
      .innerJoin(users, eq(arcRequests.userId, users.id))
      .leftJoin(units, eq(arcRequests.unitId, units.id))
      .where(eq(arcRequests.communityId, communityId))
      .orderBy(desc(arcRequests.createdAt));
    
    return results.map(r => ({
      ...r.arcRequest,
      user: r.user,
      unit: r.unit,
    }));
  }

  async createArcRequest(arcRequest: InsertArcRequest): Promise<ArcRequest> {
    const [newArcRequest] = await db.insert(arcRequests).values(arcRequest).returning();
    return newArcRequest;
  }

  async updateArcRequestStatus(id: string, status: string, adminNotes?: string): Promise<ArcRequest> {
    const updateData: any = { status, updatedAt: new Date() };
    if (adminNotes !== undefined) {
      updateData.adminNotes = adminNotes;
    }
    const [arcRequest] = await db
      .update(arcRequests)
      .set(updateData)
      .where(eq(arcRequests.id, id))
      .returning();
    return arcRequest;
  }

  // Announcement operations
  async getAnnouncementsByCommunity(communityId: string): Promise<any[]> {
    const results = await db
      .select({
        announcement: announcements,
        author: users,
      })
      .from(announcements)
      .leftJoin(users, eq(announcements.authorId, users.id))
      .where(eq(announcements.communityId, communityId))
      .orderBy(desc(announcements.createdAt));
    
    return results.map(r => ({
      ...r.announcement,
      author: r.author,
    }));
  }

  async createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement> {
    const [newAnnouncement] = await db.insert(announcements).values(announcement).returning();
    return newAnnouncement;
  }

  // Document operations
  async getDocumentsByCommunity(communityId: string): Promise<Document[]> {
    return await db
      .select()
      .from(documents)
      .where(eq(documents.communityId, communityId))
      .orderBy(desc(documents.createdAt));
  }

  async createDocument(document: InsertDocument): Promise<Document> {
    const [newDocument] = await db.insert(documents).values(document).returning();
    return newDocument;
  }

  // Comment operations
  async getCommentsByEntity(entityType: string, entityId: string): Promise<Comment[]> {
    return await db
      .select()
      .from(comments)
      .where(and(eq(comments.entityType, entityType), eq(comments.entityId, entityId)))
      .orderBy(desc(comments.createdAt));
  }

  async createComment(comment: InsertComment): Promise<Comment> {
    const [newComment] = await db.insert(comments).values(comment).returning();
    return newComment;
  }

  // Attachment operations
  async getAttachmentsByEntity(entityType: string, entityId: string): Promise<Attachment[]> {
    return await db
      .select()
      .from(attachments)
      .where(and(eq(attachments.entityType, entityType), eq(attachments.entityId, entityId)));
  }

  async createAttachment(attachment: InsertAttachment): Promise<Attachment> {
    const [newAttachment] = await db.insert(attachments).values(attachment).returning();
    return newAttachment;
  }
}

export const storage = new DatabaseStorage();
