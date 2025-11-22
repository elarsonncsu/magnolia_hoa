import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  boolean,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - required for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Communities table
export const communities = pgTable("communities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  address: text("address"),
  logoUrl: varchar("logo_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Users table - required for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  password: varchar("password"), // For local auth (optional, only set for email/password signups)
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role", { length: 20 }).notNull().default("resident"), // 'admin' or 'resident'
  communityId: varchar("community_id").references(() => communities.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Units table
export const units = pgTable("units", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  communityId: varchar("community_id").notNull().references(() => communities.id),
  address: text("address").notNull(),
  unitNumber: varchar("unit_number"),
  ownerId: varchar("owner_id").references(() => users.id),
  tenantId: varchar("tenant_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Requests table
export const requests = pgTable("requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  communityId: varchar("community_id").notNull().references(() => communities.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  unitId: varchar("unit_id").references(() => units.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  type: varchar("type", { length: 50 }).notNull(), // 'maintenance', 'general', 'violation_report', 'arc', 'other'
  status: varchar("status", { length: 20 }).notNull().default("submitted"), // 'submitted', 'in_progress', 'resolved'
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Violations table
export const violations = pgTable("violations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  communityId: varchar("community_id").notNull().references(() => communities.id),
  unitId: varchar("unit_id").notNull().references(() => units.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("open"), // 'open', 'resolved', 'pending'
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ARC Requests table
export const arcRequests = pgTable("arc_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  communityId: varchar("community_id").notNull().references(() => communities.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  unitId: varchar("unit_id").references(() => units.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("pending"), // 'pending', 'approved', 'denied', 'more_info_needed'
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Announcements table
export const announcements = pgTable("announcements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  communityId: varchar("community_id").notNull().references(() => communities.id),
  authorId: varchar("author_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Documents table
export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  communityId: varchar("community_id").notNull().references(() => communities.id),
  title: text("title").notNull(),
  description: text("description"),
  category: varchar("category", { length: 50 }).notNull(), // 'bylaws', 'rules', 'forms', 'meeting_minutes', 'other'
  fileUrl: text("file_url").notNull(),
  fileName: text("file_name").notNull(),
  fileSize: text("file_size"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Comments table (for requests, violations, ARC)
export const comments = pgTable("comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  entityType: varchar("entity_type", { length: 20 }).notNull(), // 'request', 'violation', 'arc_request'
  entityId: varchar("entity_id").notNull(),
  userId: varchar("user_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Attachments table (for requests, violations, ARC)
export const attachments = pgTable("attachments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  entityType: varchar("entity_type", { length: 20 }).notNull(), // 'request', 'violation', 'arc_request', 'announcement'
  entityId: varchar("entity_id").notNull(),
  fileUrl: text("file_url").notNull(),
  fileName: text("file_name").notNull(),
  fileSize: text("file_size"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const communitiesRelations = relations(communities, ({ many }) => ({
  users: many(users),
  units: many(units),
  requests: many(requests),
  violations: many(violations),
  arcRequests: many(arcRequests),
  announcements: many(announcements),
  documents: many(documents),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  community: one(communities, {
    fields: [users.communityId],
    references: [communities.id],
  }),
  ownedUnits: many(units, { relationName: "owner" }),
  tenantUnits: many(units, { relationName: "tenant" }),
  requests: many(requests),
  violations: many(violations),
  arcRequests: many(arcRequests),
  announcements: many(announcements),
  comments: many(comments),
}));

export const unitsRelations = relations(units, ({ one, many }) => ({
  community: one(communities, {
    fields: [units.communityId],
    references: [communities.id],
  }),
  owner: one(users, {
    fields: [units.ownerId],
    references: [users.id],
    relationName: "owner",
  }),
  tenant: one(users, {
    fields: [units.tenantId],
    references: [users.id],
    relationName: "tenant",
  }),
  requests: many(requests),
  violations: many(violations),
  arcRequests: many(arcRequests),
}));

export const requestsRelations = relations(requests, ({ one, many }) => ({
  community: one(communities, {
    fields: [requests.communityId],
    references: [communities.id],
  }),
  user: one(users, {
    fields: [requests.userId],
    references: [users.id],
  }),
  unit: one(units, {
    fields: [requests.unitId],
    references: [units.id],
  }),
  comments: many(comments),
  attachments: many(attachments),
}));

export const violationsRelations = relations(violations, ({ one, many }) => ({
  community: one(communities, {
    fields: [violations.communityId],
    references: [communities.id],
  }),
  unit: one(units, {
    fields: [violations.unitId],
    references: [units.id],
  }),
  user: one(users, {
    fields: [violations.userId],
    references: [users.id],
  }),
  comments: many(comments),
  attachments: many(attachments),
}));

export const arcRequestsRelations = relations(arcRequests, ({ one, many }) => ({
  community: one(communities, {
    fields: [arcRequests.communityId],
    references: [communities.id],
  }),
  user: one(users, {
    fields: [arcRequests.userId],
    references: [users.id],
  }),
  unit: one(units, {
    fields: [arcRequests.unitId],
    references: [units.id],
  }),
  comments: many(comments),
  attachments: many(attachments),
}));

export const announcementsRelations = relations(announcements, ({ one, many }) => ({
  community: one(communities, {
    fields: [announcements.communityId],
    references: [communities.id],
  }),
  author: one(users, {
    fields: [announcements.authorId],
    references: [users.id],
  }),
  attachments: many(attachments),
}));

export const documentsRelations = relations(documents, ({ one }) => ({
  community: one(communities, {
    fields: [documents.communityId],
    references: [communities.id],
  }),
}));

export const commentsRelations = relations(comments, ({ one }) => ({
  user: one(users, {
    fields: [comments.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertCommunitySchema = createInsertSchema(communities).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUnitSchema = createInsertSchema(units).omit({
  id: true,
  createdAt: true,
});

export const insertRequestSchema = createInsertSchema(requests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertViolationSchema = createInsertSchema(violations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertArcRequestSchema = createInsertSchema(arcRequests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAnnouncementSchema = createInsertSchema(announcements).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  createdAt: true,
});

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  createdAt: true,
});

export const insertAttachmentSchema = createInsertSchema(attachments).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export type InsertCommunity = z.infer<typeof insertCommunitySchema>;
export type Community = typeof communities.$inferSelect;

export type InsertUnit = z.infer<typeof insertUnitSchema>;
export type Unit = typeof units.$inferSelect;

export type InsertRequest = z.infer<typeof insertRequestSchema>;
export type Request = typeof requests.$inferSelect;

export type InsertViolation = z.infer<typeof insertViolationSchema>;
export type Violation = typeof violations.$inferSelect;

export type InsertArcRequest = z.infer<typeof insertArcRequestSchema>;
export type ArcRequest = typeof arcRequests.$inferSelect;

export type InsertAnnouncement = z.infer<typeof insertAnnouncementSchema>;
export type Announcement = typeof announcements.$inferSelect;

export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Document = typeof documents.$inferSelect;

export type InsertComment = z.infer<typeof insertCommentSchema>;
export type Comment = typeof comments.$inferSelect;

export type InsertAttachment = z.infer<typeof insertAttachmentSchema>;
export type Attachment = typeof attachments.$inferSelect;

// Relation types for admin views
export type RequestWithRelations = Request & {
  user: User;
  unit: Unit | null;
};

export type ViolationWithRelations = Violation & {
  user: User;
  unit: Unit;
};

export type ArcRequestWithRelations = ArcRequest & {
  user: User;
  unit: Unit | null;
};
