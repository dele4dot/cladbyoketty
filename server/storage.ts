import { 
  type User, 
  type InsertUser, 
  type AuthUser,
  type Customer,
  type InsertCustomer,
  type Invoice,
  type InsertInvoice,
  type Job,
  type InsertJob
} from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcrypt";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<AuthUser>;
  validateUserCredentials(email: string, password: string): Promise<AuthUser | null>;
  
  // Customer management
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  getCustomers(): Promise<Customer[]>;
  getCustomer(id: string): Promise<Customer | undefined>;
  updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer | undefined>;
  deleteCustomer(id: string): Promise<boolean>;
  
  // Invoice management
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  getInvoices(): Promise<Invoice[]>;
  getInvoice(id: string): Promise<Invoice | undefined>;
  updateInvoiceStatus(id: string, status: "paid" | "partially_paid" | "unpaid" | "overdue"): Promise<Invoice | undefined>;
  
  // Job management
  createJob(job: InsertJob): Promise<Job>;
  getJobs(): Promise<Job[]>;
  getJobsByTailor(tailorId: string): Promise<Job[]>;
  updateJobStatus(id: string, status: "pending" | "in_progress" | "completed"): Promise<Job | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private customers: Map<string, Customer>;
  private invoices: Map<string, Invoice>;
  private jobs: Map<string, Job>;
  private invoiceCounter = 1;
  private jobCounter = 1;

  constructor() {
    this.users = new Map();
    this.customers = new Map();
    this.invoices = new Map();
    this.jobs = new Map();
    // Create default admin user for testing
    this.createDefaultAdmin();
    // Create sample customers for testing
    this.createSampleCustomers();
  }

  private async createDefaultAdmin() {
    const hashedPassword = await bcrypt.hash("Admin123!", 10);
    const adminUser: User = {
      id: randomUUID(),
      email: "admin@cladbyrketty.com",
      password: hashedPassword,
      fullName: "Admin User",
      role: "admin",
      createdAt: new Date(),
    };
    this.users.set(adminUser.id, adminUser);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email.toLowerCase() === email.toLowerCase(),
    );
  }

  async createUser(insertUser: InsertUser): Promise<AuthUser> {
    const existingUser = await this.getUserByEmail(insertUser.email);
    if (existingUser) {
      throw new Error("User with this email already exists");
    }

    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      password: hashedPassword,
      createdAt: new Date(),
    };
    
    this.users.set(id, user);
    
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    };
  }

  async validateUserCredentials(email: string, password: string): Promise<AuthUser | null> {
    const user = await this.getUserByEmail(email);
    if (!user) {
      return null;
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    };
  }

  // Customer management methods
  async createCustomer(insertCustomer: InsertCustomer): Promise<Customer> {
    const id = randomUUID();
    const customer: Customer = {
      id,
      name: insertCustomer.name,
      email: insertCustomer.email,
      phone: insertCustomer.phone || null,
      address: insertCustomer.address || null,
      createdAt: new Date(),
    };
    
    this.customers.set(id, customer);
    return customer;
  }

  async getCustomers(): Promise<Customer[]> {
    return Array.from(this.customers.values()).sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    return this.customers.get(id);
  }

  async updateCustomer(id: string, updates: Partial<InsertCustomer>): Promise<Customer | undefined> {
    const customer = this.customers.get(id);
    if (!customer) return undefined;

    const updatedCustomer: Customer = { ...customer, ...updates };
    this.customers.set(id, updatedCustomer);
    return updatedCustomer;
  }

  async deleteCustomer(id: string): Promise<boolean> {
    return this.customers.delete(id);
  }

  // Invoice management methods
  async createInvoice(insertInvoice: InsertInvoice): Promise<Invoice> {
    const id = randomUUID();
    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(this.invoiceCounter++).padStart(3, '0')}`;
    
    // Calculate totals
    const subtotal = insertInvoice.items.reduce((sum, item) => sum + item.total, 0);
    const total = subtotal + insertInvoice.tax;

    const invoice: Invoice = {
      id,
      invoiceNumber,
      customerId: insertInvoice.customerId,
      items: JSON.stringify(insertInvoice.items),
      subtotal: subtotal.toFixed(2),
      tax: insertInvoice.tax.toFixed(2),
      total: total.toFixed(2),
      status: "unpaid",
      dueDate: insertInvoice.dueDate,
      createdAt: new Date(),
    };
    
    this.invoices.set(id, invoice);
    return invoice;
  }

  async getInvoices(): Promise<Invoice[]> {
    return Array.from(this.invoices.values()).sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getInvoice(id: string): Promise<Invoice | undefined> {
    return this.invoices.get(id);
  }

  async updateInvoiceStatus(id: string, status: "paid" | "partially_paid" | "unpaid" | "overdue"): Promise<Invoice | undefined> {
    const invoice = this.invoices.get(id);
    if (!invoice) return undefined;

    const updatedInvoice: Invoice = { ...invoice, status };
    this.invoices.set(id, updatedInvoice);
    return updatedInvoice;
  }

  // Job management methods
  async createJob(insertJob: InsertJob): Promise<Job> {
    const id = randomUUID();
    const jobNumber = `JOB-${new Date().getFullYear()}-${String(this.jobCounter++).padStart(3, '0')}`;
    
    const job: Job = {
      id,
      jobNumber,
      customerId: insertJob.customerId,
      description: insertJob.description,
      tailorId: insertJob.tailorId || null,
      status: "pending",
      dueDate: insertJob.dueDate,
      createdAt: new Date(),
    };
    
    this.jobs.set(id, job);
    return job;
  }

  async getJobs(): Promise<Job[]> {
    return Array.from(this.jobs.values()).sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getJobsByTailor(tailorId: string): Promise<Job[]> {
    return Array.from(this.jobs.values())
      .filter(job => job.tailorId === tailorId)
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  }

  async updateJobStatus(id: string, status: "pending" | "in_progress" | "completed"): Promise<Job | undefined> {
    const job = this.jobs.get(id);
    if (!job) return undefined;

    const updatedJob: Job = { ...job, status };
    this.jobs.set(id, updatedJob);
    return updatedJob;
  }

  private createSampleCustomers() {
    const sampleCustomers = [
      {
        name: "Sarah Johnson",
        email: "sarah.johnson@email.com",
        phone: "+1 (555) 234-5678",
        address: "123 Fashion Ave, Style City, NY 10001"
      },
      {
        name: "Michael Chen", 
        email: "michael.chen@email.com",
        phone: "+1 (555) 345-6789",
        address: "456 Designer Blvd, Trend Town, CA 90210"
      },
      {
        name: "Emily Rodriguez",
        email: "emily.rodriguez@email.com",
        phone: "+1 (555) 456-7890",
        address: "789 Couture St, Fashion District, FL 33101"
      }
    ];

    sampleCustomers.forEach((customerData, index) => {
      const id = `sample-customer-${index + 1}`;
      const customer: Customer = {
        id,
        name: customerData.name,
        email: customerData.email,
        phone: customerData.phone,
        address: customerData.address,
        createdAt: new Date(Date.now() - (index + 1) * 24 * 60 * 60 * 1000), // Stagger creation dates
      };
      this.customers.set(id, customer);
    });
  }
}

export const storage = new MemStorage();
