import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { ArrowLeft, Plus, FileText, Eye, Download, Send } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { InvoiceForm } from "@/components/invoice-form";
import { format } from "date-fns";

interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  items: string;
  subtotal: string;
  tax: string;
  total: string;
  status: "paid" | "partially_paid" | "unpaid" | "overdue";
  dueDate: string;
  createdAt: string;
}

interface Customer {
  id: string;
  name: string;
  email: string;
}

export default function Invoices() {
  const { user } = useAuth();
  const [showCreateForm, setShowCreateForm] = useState(false);

  if (!user) return null;

  // Fetch invoices
  const { data: invoicesData, isLoading: isLoadingInvoices } = useQuery({
    queryKey: ["/api/invoices"],
    queryFn: () => apiRequest("/api/invoices"),
  });

  // Fetch customers to map customer IDs to names
  const { data: customersData } = useQuery({
    queryKey: ["/api/customers"],
    queryFn: () => apiRequest("/api/customers"),
  });

  const invoices: Invoice[] = invoicesData?.invoices || [];
  const customers: Customer[] = customersData?.customers || [];

  const getCustomerName = (customerId: string) => {
    const customer = customers.find(c => c.id === customerId);
    return customer?.name || "Unknown Customer";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid": return "bg-green-100 text-green-800";
      case "partially_paid": return "bg-yellow-100 text-yellow-800";
      case "unpaid": return "bg-gray-100 text-gray-800";
      case "overdue": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "paid": return "Paid";
      case "partially_paid": return "Partially Paid";
      case "unpaid": return "Unpaid";
      case "overdue": return "Overdue";
      default: return status;
    }
  };

  if (showCreateForm) {
    return (
      <div className="min-h-screen bg-muted/30">
        <header className="bg-background border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center h-16">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowCreateForm(false)}
                data-testid="button-back-to-list"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Invoices
              </Button>
            </div>
          </div>
        </header>
        <main className="py-8">
          <InvoiceForm 
            onSuccess={() => setShowCreateForm(false)}
            onCancel={() => setShowCreateForm(false)}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="bg-background border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Link to="/dashboard">
                <Button variant="ghost" size="sm" data-testid="button-back">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <h1 className="text-xl font-bold text-foreground">Invoices</h1>
            </div>
            
            <Button 
              className="bg-primary hover:bg-primary/90" 
              data-testid="button-create-invoice"
              onClick={() => setShowCreateForm(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Invoice
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoadingInvoices ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading invoices...</p>
              </div>
            </CardContent>
          </Card>
        ) : invoices.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="mr-2 h-5 w-5" />
                Invoice Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <FileText className="text-primary h-8 w-8" />
                </div>
                <h3 className="text-lg font-medium text-foreground mb-2">No invoices yet</h3>
                <p className="text-muted-foreground mb-6">
                  Get started by creating your first invoice for customers
                </p>
                <Button 
                  className="bg-primary hover:bg-primary/90" 
                  data-testid="button-create-first-invoice"
                  onClick={() => setShowCreateForm(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Invoice
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="mr-2 h-5 w-5" />
                  Invoice Management ({invoices.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full table-auto">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-medium">Invoice #</th>
                        <th className="text-left py-3 px-4 font-medium">Customer</th>
                        <th className="text-left py-3 px-4 font-medium">Total</th>
                        <th className="text-left py-3 px-4 font-medium">Status</th>
                        <th className="text-left py-3 px-4 font-medium">Due Date</th>
                        <th className="text-left py-3 px-4 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoices.map((invoice) => (
                        <tr key={invoice.id} className="border-b hover:bg-muted/50">
                          <td className="py-3 px-4 font-mono text-sm">{invoice.invoiceNumber}</td>
                          <td className="py-3 px-4">{getCustomerName(invoice.customerId)}</td>
                          <td className="py-3 px-4 font-medium">${invoice.total}</td>
                          <td className="py-3 px-4">
                            <Badge className={getStatusColor(invoice.status)}>
                              {getStatusLabel(invoice.status)}
                            </Badge>
                          </td>
                          <td className="py-3 px-4">
                            {format(new Date(invoice.dueDate), "MMM dd, yyyy")}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex space-x-2">
                              <Button 
                                size="sm" 
                                variant="outline"
                                data-testid={`button-view-${invoice.id}`}
                                onClick={() => alert("Invoice viewer will be implemented in the next phase")}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                data-testid={`button-download-${invoice.id}`}
                                onClick={() => alert("PDF download will be implemented in the next phase")}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                data-testid={`button-send-${invoice.id}`}
                                onClick={() => alert("Email/WhatsApp sharing will be implemented in the next phase")}
                              >
                                <Send className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}