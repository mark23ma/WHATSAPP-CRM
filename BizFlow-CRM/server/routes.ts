import type { Express } from "express";
import type { Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { insertUserSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  setupAuth(app);

  // === DASHBOARD ===
  app.get(api.dashboard.stats.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const stats = await storage.getDashboardStats();
    res.json(stats);
  });

  // === CUSTOMERS ===
  app.get(api.customers.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const { search, status } = req.query;
    const customers = await storage.getCustomers(search as string, status as string);
    res.json(customers);
  });

  app.get(api.customers.get.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const customer = await storage.getCustomer(Number(req.params.id));
    if (!customer) return res.status(404).json({ message: "Customer not found" });
    res.json(customer);
  });

  app.post(api.customers.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    try {
      const input = api.customers.create.input.parse(req.body);
      const customer = await storage.createCustomer(input);
      res.status(201).json(customer);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.patch(api.customers.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    try {
      const input = api.customers.update.input.parse(req.body);
      const customer = await storage.updateCustomer(Number(req.params.id), input);
      res.json(customer);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err; // Or 404 handled by storage?
    }
  });

  // === CONVERSATIONS ===
  app.get(api.conversations.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const conversations = await storage.getConversations(Number(req.params.customerId));
    res.json(conversations);
  });

  app.post(api.conversations.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    try {
      const input = api.conversations.create.input.parse({
        ...req.body,
        customerId: Number(req.params.customerId) // Inject customerId from params
      });
      // But wait, the shared route input schema omitted customerId!
      // We need to re-add it or use a combined schema.
      // The shared route input is `insertConversationSchema.omit({ customerId: true })`
      // So we parse body with that, then combine.
      
      const bodyInput = api.conversations.create.input.parse(req.body);
      const conversation = await storage.createConversation({
        ...bodyInput,
        customerId: Number(req.params.customerId)
      });
      res.status(201).json(conversation);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // === PAYMENTS ===
  app.get(api.payments.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const payments = await storage.getPayments();
    res.json(payments);
  });

  app.post(api.payments.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    try {
      const input = api.payments.create.input.parse(req.body);
      const payment = await storage.createPayment(input);
      res.status(201).json(payment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.patch(api.payments.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    try {
      const input = api.payments.update.input.parse(req.body);
      const payment = await storage.updatePayment(Number(req.params.id), input);
      res.json(payment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // === SETTINGS ===
  app.get(api.settings.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const settings = await storage.getSettings();
    res.json(settings);
  });

  app.post(api.settings.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    try {
      const { key, value } = api.settings.update.input.parse(req.body);
      const setting = await storage.updateSetting(key, value);
      res.json(setting);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Seed Data
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingUsers = await storage.getUserByUsername("admin");
  if (!existingUsers) {
    await storage.createUser({
      email: "admin",
      password: "admin", // In real app, hash this!
      businessName: "My WhatsApp Business",
      role: "admin"
    });
  }

  const existingCustomers = await storage.getCustomers();
  if (existingUsers && existingCustomers.length === 0) {
    const cust1 = await storage.createCustomer({
      name: "John Doe",
      phone: "+1234567890",
      status: "active",
      tags: ["vip", "repeat"],
      notes: "Likes coffee products",
      totalSpent: 5000,
    });
    
    await storage.createConversation({
      customerId: cust1.id,
      message: "Hi, I'm interested in the premium plan.",
      direction: "inbound",
    });
    
    await storage.createConversation({
      customerId: cust1.id,
      message: "Great! Here are the details...",
      direction: "outbound",
    });

    const cust2 = await storage.createCustomer({
      name: "Jane Smith",
      phone: "+0987654321",
      status: "new",
      tags: ["lead"],
      notes: "Found via Instagram",
      totalSpent: 0,
    });
  }
}
