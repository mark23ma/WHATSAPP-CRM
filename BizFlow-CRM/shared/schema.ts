import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  businessName: text("business_name").notNull(),
  role: text("role").default("staff").notNull(), // 'admin' | 'staff'
  createdAt: timestamp("created_at").defaultNow(),
});

export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(), // Unique constraint often useful, but maybe multiple contacts
  status: text("status").default("new").notNull(), // 'new', 'active', 'paid', 'pending', 'inactive'
  tags: text("tags").array(),
  notes: text("notes"),
  totalSpent: integer("total_spent").default(0), // In cents
  lastInteractionAt: timestamp("last_interaction_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").notNull(),
  message: text("message").notNull(),
  direction: text("direction").notNull(), // 'inbound' | 'outbound'
  timestamp: timestamp("timestamp").defaultNow(),
});

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").notNull(),
  amount: integer("amount").notNull(), // In cents
  method: text("method").notNull(), // 'mpesa', 'cash', 'bank'
  reference: text("reference"),
  status: text("status").default("pending").notNull(), // 'paid', 'pending', 'failed'
  date: timestamp("date").defaultNow(),
});

export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: jsonb("value"), // Flexible storage for settings
  updatedAt: timestamp("updated_at").defaultNow(),
});

// === RELATIONS ===

export const customersRelations = relations(customers, ({ many }) => ({
  conversations: many(conversations),
  payments: many(payments),
}));

export const conversationsRelations = relations(conversations, ({ one }) => ({
  customer: one(customers, {
    fields: [conversations.customerId],
    references: [customers.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  customer: one(customers, {
    fields: [payments.customerId],
    references: [customers.id],
  }),
}));

// === BASE SCHEMAS ===

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertCustomerSchema = createInsertSchema(customers).omit({ id: true, createdAt: true, lastInteractionAt: true, totalSpent: true });
export const insertConversationSchema = createInsertSchema(conversations).omit({ id: true, timestamp: true });
export const insertPaymentSchema = createInsertSchema(payments).omit({ id: true, date: true });
export const insertSettingSchema = createInsertSchema(settings).omit({ id: true, updatedAt: true });

// === EXPLICIT API CONTRACT TYPES ===

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;

export type Setting = typeof settings.$inferSelect;
export type InsertSetting = z.infer<typeof insertSettingSchema>;

// Request Types
export type CreateCustomerRequest = InsertCustomer;
export type UpdateCustomerRequest = Partial<InsertCustomer>;

export type CreateConversationRequest = InsertConversation;
export type CreatePaymentRequest = InsertPayment;
export type UpdatePaymentRequest = Partial<InsertPayment>;

// Dashboard Stats Type
export type DashboardStats = {
  conversationsToday: number;
  newCustomersToday: number;
  paidCustomersToday: number;
  pendingPaymentsCount: number;
  revenueToday: number;
  revenueMonth: number;
};
