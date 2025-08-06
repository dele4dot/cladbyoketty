import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertInvoiceSchema, type InsertInvoice, type InvoiceItem } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, CalendarIcon } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Plus, Trash2, FileText, DollarSign } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import ReactDatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
}

interface InvoiceFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function InvoiceForm({ onSuccess, onCancel }: InvoiceFormProps) {
  const [dueDate, setDueDate] = useState<Date>(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)); // 30 days from now
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<InsertInvoice>({
    resolver: zodResolver(insertInvoiceSchema),
    defaultValues: {
      customerId: "",
      items: [{ description: "", quantity: 1, unitPrice: 0, total: 0 }],
      tax: 0,
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  // Fetch customers
  const { data: customersData, isLoading: isLoadingCustomers } = useQuery({
    queryKey: ["/api/customers"],
  });

  const customers: Customer[] = customersData?.customers || [];

  // Create invoice mutation
  const createInvoiceMutation = useMutation({
    mutationFn: (data: InsertInvoice) => apiRequest("/api/invoices", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        ...data,
        dueDate: data.dueDate.toISOString(),
      }),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      toast({
        title: "Invoice Created",
        description: "Your invoice has been created successfully.",
      });
      onSuccess?.();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create invoice.",
        variant: "destructive",
      });
    },
  });

  const calculateItemTotal = (quantity: number, unitPrice: number) => {
    return quantity * unitPrice;
  };

  const watchedItems = form.watch("items");
  const subtotal = watchedItems.reduce((sum, item) => sum + (item.total || 0), 0);
  const tax = form.watch("tax") || 0;
  const total = subtotal + tax;

  // Update item totals when quantity or unit price changes
  const updateItemTotal = (index: number) => {
    const item = form.getValues(`items.${index}`);
    const total = calculateItemTotal(item.quantity, item.unitPrice);
    form.setValue(`items.${index}.total`, total);
  };

  const onSubmit = (data: InsertInvoice) => {
    const processedData = {
      ...data,
      dueDate,
      items: data.items.map(item => ({
        ...item,
        total: calculateItemTotal(item.quantity, item.unitPrice)
      }))
    };
    createInvoiceMutation.mutate(processedData);
  };

  const addItem = () => {
    append({ description: "", quantity: 1, unitPrice: 0, total: 0 });
  };

  const removeItem = (index: number) => {
    if (fields.length > 1) {
      remove(index);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Card className="glass-effect luxury-shadow">
        <CardHeader className="bg-gradient-to-r from-primary/10 to-primary/5">
          <CardTitle className="flex items-center text-2xl">
            <FileText className="mr-3 h-6 w-6 text-primary" />
            Create New Invoice
          </CardTitle>
        </CardHeader>
        
        <CardContent className="p-8">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Customer Selection */}
            <div className="space-y-2">
              <Label className="text-lg font-medium">Customer</Label>
              <Select 
                onValueChange={(value) => form.setValue("customerId", value)}
                data-testid="select-customer"
              >
                <SelectTrigger className="w-full h-12 input-focus">
                  <SelectValue placeholder="Select a customer" />
                </SelectTrigger>
                <SelectContent>
                  {isLoadingCustomers ? (
                    <SelectItem value="loading" disabled>Loading customers...</SelectItem>
                  ) : customers.length === 0 ? (
                    <SelectItem value="none" disabled>No customers found</SelectItem>
                  ) : (
                    customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.name} ({customer.email})
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              {form.formState.errors.customerId && (
                <p className="text-destructive text-sm">{form.formState.errors.customerId.message}</p>
              )}
            </div>

            {/* Due Date */}
            <div className="space-y-2">
              <Label className="text-lg font-medium">Due Date</Label>
              <div className="w-full">
                <ReactDatePicker
                  selected={dueDate}
                  onChange={(date: Date) => {
                    setDueDate(date);
                    form.setValue("dueDate", date);
                  }}
                  dateFormat="MMMM d, yyyy"
                  minDate={new Date()}
                  className="w-full h-12 px-3 py-2 border border-border rounded-md input-focus"
                  data-testid="input-due-date"
                />
              </div>
            </div>

            {/* Invoice Items */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-lg font-medium">Invoice Items</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addItem}
                  className="text-primary border-primary hover:bg-primary/10"
                  data-testid="button-add-item"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Item
                </Button>
              </div>

              <div className="space-y-4">
                {fields.map((field, index) => (
                  <Card key={field.id} className="p-4 border-primary/20">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                      <div className="md:col-span-5">
                        <Label htmlFor={`items.${index}.description`}>Description</Label>
                        <Input
                          id={`items.${index}.description`}
                          placeholder="Item description"
                          className="input-focus"
                          data-testid={`input-item-description-${index}`}
                          {...form.register(`items.${index}.description`)}
                        />
                        {form.formState.errors.items?.[index]?.description && (
                          <p className="text-destructive text-xs mt-1">
                            {form.formState.errors.items[index]?.description?.message}
                          </p>
                        )}
                      </div>

                      <div className="md:col-span-2">
                        <Label htmlFor={`items.${index}.quantity`}>Quantity</Label>
                        <Input
                          id={`items.${index}.quantity`}
                          type="number"
                          min="1"
                          className="input-focus"
                          data-testid={`input-item-quantity-${index}`}
                          {...form.register(`items.${index}.quantity`, {
                            valueAsNumber: true,
                            onChange: () => updateItemTotal(index)
                          })}
                        />
                        {form.formState.errors.items?.[index]?.quantity && (
                          <p className="text-destructive text-xs mt-1">
                            {form.formState.errors.items[index]?.quantity?.message}
                          </p>
                        )}
                      </div>

                      <div className="md:col-span-2">
                        <Label htmlFor={`items.${index}.unitPrice`}>Unit Price</Label>
                        <Input
                          id={`items.${index}.unitPrice`}
                          type="number"
                          step="0.01"
                          min="0"
                          className="input-focus"
                          data-testid={`input-item-price-${index}`}
                          {...form.register(`items.${index}.unitPrice`, {
                            valueAsNumber: true,
                            onChange: () => updateItemTotal(index)
                          })}
                        />
                        {form.formState.errors.items?.[index]?.unitPrice && (
                          <p className="text-destructive text-xs mt-1">
                            {form.formState.errors.items[index]?.unitPrice?.message}
                          </p>
                        )}
                      </div>

                      <div className="md:col-span-2">
                        <Label>Total</Label>
                        <div className="h-10 px-3 py-2 bg-muted rounded-md flex items-center font-medium">
                          ${calculateItemTotal(
                            form.watch(`items.${index}.quantity`) || 0,
                            form.watch(`items.${index}.unitPrice`) || 0
                          ).toFixed(2)}
                        </div>
                      </div>

                      <div className="md:col-span-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeItem(index)}
                          disabled={fields.length === 1}
                          className="text-destructive border-destructive hover:bg-destructive/10"
                          data-testid={`button-remove-item-${index}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            {/* Tax and Totals */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <Label htmlFor="tax" className="text-lg font-medium">Tax Amount</Label>
                <Input
                  id="tax"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  className="input-focus"
                  data-testid="input-tax"
                  {...form.register("tax", { valueAsNumber: true })}
                />
                {form.formState.errors.tax && (
                  <p className="text-destructive text-sm">{form.formState.errors.tax.message}</p>
                )}
              </div>

              <Card className="p-4 bg-primary/5 border-primary/20">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Subtotal:</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Tax:</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  <hr className="border-primary/20" />
                  <div className="flex justify-between items-center text-lg font-bold text-primary">
                    <span>Total:</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>
              </Card>
            </div>

            {/* Form Actions */}
            <div className="flex flex-col sm:flex-row gap-4 pt-6">
              <Button
                type="submit"
                disabled={createInvoiceMutation.isPending}
                className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground h-12"
                data-testid="button-create-invoice"
              >
                {createInvoiceMutation.isPending ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-primary-foreground border-t-transparent mr-2" />
                ) : (
                  <DollarSign className="mr-2 h-5 w-5" />
                )}
                {createInvoiceMutation.isPending ? "Creating Invoice..." : "Create Invoice"}
              </Button>
              
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                className="flex-1 h-12"
                data-testid="button-cancel"
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}