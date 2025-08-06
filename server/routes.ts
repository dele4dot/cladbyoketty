import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  loginSchema, 
  insertCustomerSchema,
  insertInvoiceSchema,
  insertJobSchema,
  type AuthUser 
} from "@shared/schema";
import jwt from "jsonwebtoken";
import { z } from "zod";

const JWT_SECRET = process.env.JWT_SECRET || "cladbyo ketty-secret-key-2025";

interface AuthRequest extends Request {
  user?: AuthUser;
}

// Middleware to verify JWT token
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Register endpoint
  app.post("/api/auth/register", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(validatedData);
      
      const token = jwt.sign(user, JWT_SECRET, { expiresIn: '7d' });
      
      res.status(201).json({
        success: true,
        message: "Account created successfully",
        user,
        token
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      
      if (error instanceof Error) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }
      
      res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  });

  // Login endpoint
  app.post("/api/auth/login", async (req, res) => {
    try {
      const validatedData = loginSchema.parse(req.body);
      const user = await storage.validateUserCredentials(
        validatedData.email,
        validatedData.password
      );
      
      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password"
        });
      }
      
      const token = jwt.sign(user, JWT_SECRET, { expiresIn: '7d' });
      
      res.json({
        success: true,
        message: "Login successful",
        user,
        token
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  });

  // Get current user endpoint
  app.get("/api/auth/me", authenticateToken, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found"
        });
      }
      
      res.json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  });

  // Logout endpoint (client-side will handle token removal)
  app.post("/api/auth/logout", authenticateToken, async (req, res) => {
    res.json({
      success: true,
      message: "Logout successful"
    });
  });

  // Customer routes
  app.post("/api/customers", authenticateToken, async (req: any, res) => {
    try {
      const validatedData = insertCustomerSchema.parse(req.body);
      const customer = await storage.createCustomer(validatedData);
      
      res.status(201).json({
        success: true,
        customer
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  });

  app.get("/api/customers", authenticateToken, async (req: any, res) => {
    try {
      const customers = await storage.getCustomers();
      res.json({ success: true, customers });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  });

  app.get("/api/customers/:id", authenticateToken, async (req: any, res) => {
    try {
      const customer = await storage.getCustomer(req.params.id);
      if (!customer) {
        return res.status(404).json({
          success: false,
          message: "Customer not found"
        });
      }
      res.json({ success: true, customer });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  });

  // Invoice routes
  app.post("/api/invoices", authenticateToken, async (req: any, res) => {
    try {
      // Convert date string to Date object
      const parsedData = {
        ...req.body,
        dueDate: new Date(req.body.dueDate)
      };
      
      const validatedData = insertInvoiceSchema.parse(parsedData);
      const invoice = await storage.createInvoice(validatedData);
      
      res.status(201).json({
        success: true,
        invoice
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  });

  app.get("/api/invoices", authenticateToken, async (req: any, res) => {
    try {
      const invoices = await storage.getInvoices();
      res.json({ success: true, invoices });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  });

  app.get("/api/invoices/:id", authenticateToken, async (req: any, res) => {
    try {
      const invoice = await storage.getInvoice(req.params.id);
      if (!invoice) {
        return res.status(404).json({
          success: false,
          message: "Invoice not found"
        });
      }
      res.json({ success: true, invoice });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  });

  app.patch("/api/invoices/:id/status", authenticateToken, async (req: any, res) => {
    try {
      const { status } = req.body;
      const invoice = await storage.updateInvoiceStatus(req.params.id, status);
      
      if (!invoice) {
        return res.status(404).json({
          success: false,
          message: "Invoice not found"
        });
      }
      
      res.json({ success: true, invoice });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  });

  // Job routes
  app.post("/api/jobs", authenticateToken, async (req: any, res) => {
    try {
      const parsedData = {
        ...req.body,
        dueDate: new Date(req.body.dueDate)
      };
      
      const validatedData = insertJobSchema.parse(parsedData);
      const job = await storage.createJob(validatedData);
      
      res.status(201).json({
        success: true,
        job
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  });

  app.get("/api/jobs", authenticateToken, async (req: any, res) => {
    try {
      const { tailor } = req.query;
      let jobs;
      
      if (tailor) {
        jobs = await storage.getJobsByTailor(tailor as string);
      } else {
        jobs = await storage.getJobs();
      }
      
      res.json({ success: true, jobs });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  });

  app.patch("/api/jobs/:id/status", authenticateToken, async (req: any, res) => {
    try {
      const { status } = req.body;
      const job = await storage.updateJobStatus(req.params.id, status);
      
      if (!job) {
        return res.status(404).json({
          success: false,
          message: "Job not found"
        });
      }
      
      res.json({ success: true, job });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
