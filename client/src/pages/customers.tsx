import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowLeft, Plus, Users } from "lucide-react";

export default function Customers() {
  const { user } = useAuth();

  if (!user) return null;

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
              <h1 className="text-xl font-bold text-foreground">Customers</h1>
            </div>
            
            <Button 
              className="bg-primary hover:bg-primary/90" 
              data-testid="button-add-customer"
              onClick={() => alert("Customer creation form will be implemented in the next phase. This button shows the navigation is working!")}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Customer
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="mr-2 h-5 w-5" />
              Customer Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="text-primary h-8 w-8" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2">No customers yet</h3>
              <p className="text-muted-foreground mb-6">
                Start building your customer database to manage relationships better
              </p>
              <Button 
                className="bg-primary hover:bg-primary/90" 
                data-testid="button-add-first-customer"
                onClick={() => alert("Customer creation form will be implemented in the next phase. This button shows the navigation is working!")}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Customer
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}