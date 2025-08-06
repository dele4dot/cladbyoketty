import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role").notNull().$type<"tailor" | "finance" | "support" | "admin">(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  password: true,
  fullName: true,
  role: true,
}).extend({
  password: z.string().min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  email: z.string().email("Please enter a valid email address"),
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  role: z.enum(["tailor", "finance", "support", "admin"], {
    required_error: "Please select a role",
  }),
});

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type LoginRequest = z.infer<typeof loginSchema>;

// Customer schema
export const customers = pgTable("customers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  address: text("address"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Invoice schema
export const invoices = pgTable("invoices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceNumber: text("invoice_number").notNull().unique(),
  customerId: varchar("customer_id").references(() => customers.id).notNull(),
  items: text("items").notNull(), // JSON string of invoice items
  subtotal: text("subtotal").notNull(), // Using text for precise decimal handling
  tax: text("tax").default("0"),
  total: text("total").notNull(),
  status: text("status").notNull().$type<"paid" | "partially_paid" | "unpaid" | "overdue">().default("unpaid"),
  dueDate: timestamp("due_date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Job schema
export const jobs = pgTable("jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobNumber: text("job_number").notNull().unique(),
  customerId: varchar("customer_id").references(() => customers.id).notNull(),
  description: text("description").notNull(),
  tailorId: varchar("tailor_id").references(() => users.id),
  status: text("status").notNull().$type<"pending" | "in_progress" | "completed">().default("pending"),
  dueDate: timestamp("due_date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertCustomerSchema = createInsertSchema(customers).pick({
  name: true,
  email: true,
  phone: true,
  address: true,
}).extend({
  name: z.string().min(2, "Customer name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export const invoiceItemSchema = z.object({
  description: z.string().min(1, "Item description is required"),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  unitPrice: z.number().min(0.01, "Unit price must be greater than 0"),
  total: z.number(),
});

export const insertInvoiceSchema = z.object({
  customerId: z.string().min(1, "Customer is required"),
  items: z.array(invoiceItemSchema).min(1, "At least one item is required"),
  tax: z.number().min(0).default(0),
  dueDate: z.date(),
});

export const insertJobSchema = createInsertSchema(jobs).pick({
  customerId: true,
  description: true,
  tailorId: true,
  dueDate: true,
}).extend({
  customerId: z.string().min(1, "Customer is required"),
  description: z.string().min(5, "Job description must be at least 5 characters"),
  tailorId: z.string().optional(),
  dueDate: z.date(),
});

// Types
export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Invoice = typeof invoices.$inferSelect;
export type InvoiceItem = z.infer<typeof invoiceItemSchema>;
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type Job = typeof jobs.$inferSelect;
export type InsertJob = z.infer<typeof insertJobSchema>;

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: "tailor" | "finance" | "support" | "admin";
}
