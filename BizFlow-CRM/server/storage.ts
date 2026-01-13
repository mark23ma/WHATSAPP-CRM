import { 
  users, customers, conversations, payments, settings,
  type User, type InsertUser,
  type Customer, type InsertCustomer, type UpdateCustomerRequest,
  type Conversation, type InsertConversation,
  type Payment, type InsertPayment, type UpdatePaymentRequest,
  type Setting, type InsertSetting,
  type DashboardStats
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and } from "drizzle-orm";

export interface IStorage {
  // Auth
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Customers
  getCustomers(search?: string, status?: string): Promise<Customer[]>;
  getCustomer(id: number): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: number, updates: UpdateCustomerRequest): Promise<Customer>;
  
  // Conversations
  getConversations(customerId: number): Promise<Conversation[]>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;

  // Payments
  getPayments(): Promise<(Payment & { customer: Customer | null })[]>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: number, updates: UpdatePaymentRequest): Promise<Payment>;

  // Settings
  getSettings(): Promise<Setting[]>;
  updateSetting(key: string, value: any): Promise<Setting>;

  // Dashboard
  getDashboardStats(): Promise<DashboardStats>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getCustomers(search?: string, status?: string): Promise<Customer[]> {
    let query = db.select().from(customers);
    
    // Simple filtering - could be expanded
    if (status) {
      query.where(eq(customers.status, status));
    }
    
    // Search is handled in memory or basic exact match for now if simple
    // For proper search, we'd use ILIKE, but keeping it simple for now
    const results = await query.orderBy(desc(customers.lastInteractionAt));
    
    if (search) {
      const lowerSearch = search.toLowerCase();
      return results.filter(c => 
        c.name.toLowerCase().includes(lowerSearch) || 
        c.phone.includes(lowerSearch)
      );
    }
    
    return results;
  }

  async getCustomer(id: number): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.id, id));
    return customer;
  }

  async createCustomer(insertCustomer: InsertCustomer): Promise<Customer> {
    const [customer] = await db.insert(customers).values(insertCustomer).returning();
    return customer;
  }

  async updateCustomer(id: number, updates: UpdateCustomerRequest): Promise<Customer> {
    const [customer] = await db.update(customers)
      .set({ ...updates, lastInteractionAt: new Date() })
      .where(eq(customers.id, id))
      .returning();
    return customer;
  }

  async getConversations(customerId: number): Promise<Conversation[]> {
    return await db.select()
      .from(conversations)
      .where(eq(conversations.customerId, customerId))
      .orderBy(conversations.timestamp);
  }

  async createConversation(insertConversation: InsertConversation): Promise<Conversation> {
    const [conversation] = await db.insert(conversations).values(insertConversation).returning();
    
    // Update customer's last interaction
    await db.update(customers)
      .set({ lastInteractionAt: new Date() })
      .where(eq(customers.id, insertConversation.customerId));

    return conversation;
  }

  async getPayments(): Promise<(Payment & { customer: Customer | null })[]> {
    // Join would be better, but doing separate queries for simplicity or using drizzle relations
    // Using simple query + map for now or better, let's try a join if possible or just fetch all
    // Let's stick to simple implementation: fetch payments, then fetch customers if needed?
    // Actually, let's use the query builder with relations if we had them setup perfectly for query builder
    // Or just raw SQL join.
    // Let's just fetch payments and we can enrich them in the route or here.
    
    // Simple version:
    const allPayments = await db.select().from(payments).orderBy(desc(payments.date));
    const allCustomers = await db.select().from(customers);
    const customerMap = new Map(allCustomers.map(c => [c.id, c]));
    
    return allPayments.map(p => ({
      ...p,
      customer: customerMap.get(p.customerId) || null
    }));
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const [payment] = await db.insert(payments).values(insertPayment).returning();
    
    // Auto-update customer status if payment is 'paid'
    if (insertPayment.status === 'paid') {
      const customer = await this.getCustomer(insertPayment.customerId);
      if (customer) {
        // Update total spent
        await db.update(customers)
          .set({ 
            status: 'paid',
            totalSpent: (customer.totalSpent || 0) + insertPayment.amount
          })
          .where(eq(customers.id, insertPayment.customerId));
      }
    }
    
    return payment;
  }

  async updatePayment(id: number, updates: UpdatePaymentRequest): Promise<Payment> {
    const [payment] = await db.update(payments)
      .set(updates)
      .where(eq(payments.id, id))
      .returning();
    return payment;
  }

  async getSettings(): Promise<Setting[]> {
    return await db.select().from(settings);
  }

  async updateSetting(key: string, value: any): Promise<Setting> {
    const [existing] = await db.select().from(settings).where(eq(settings.key, key));
    
    if (existing) {
      const [updated] = await db.update(settings)
        .set({ value, updatedAt: new Date() })
        .where(eq(settings.key, key))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(settings)
        .values({ key, value })
        .returning();
      return created;
    }
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // This is rough approximation logic - in production use proper SQL aggregate queries
    const allConversations = await db.select().from(conversations);
    const allCustomers = await db.select().from(customers);
    const allPayments = await db.select().from(payments);

    const conversationsToday = allConversations.filter(c => c.timestamp && c.timestamp >= startOfDay).length;
    const newCustomersToday = allCustomers.filter(c => c.createdAt && c.createdAt >= startOfDay).length;
    
    const paidCustomersToday = allCustomers.filter(c => 
      c.status === 'paid' && c.lastInteractionAt && c.lastInteractionAt >= startOfDay
    ).length; // Rough proxy

    const pendingPaymentsCount = allPayments.filter(p => p.status === 'pending').length;

    const revenueToday = allPayments
      .filter(p => p.status === 'paid' && p.date && p.date >= startOfDay)
      .reduce((sum, p) => sum + p.amount, 0);

    const revenueMonth = allPayments
      .filter(p => p.status === 'paid' && p.date && p.date >= startOfMonth)
      .reduce((sum, p) => sum + p.amount, 0);

    return {
      conversationsToday,
      newCustomersToday,
      paidCustomersToday,
      pendingPaymentsCount,
      revenueToday,
      revenueMonth
    };
  }
}

export const storage = new DatabaseStorage();
