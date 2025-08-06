import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowLeft, Plus, Users } from "lucide-react";

export default function UsersManagement() {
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
              <h1 className="text-xl font-bold text-foreground">User Management</h1>
            </div>
            
            <Button 
              className="bg-primary hover:bg-primary/90" 
              data-testid="button-create-user"
              onClick={() => alert("User creation form will be implemented in the next phase. This button shows the navigation is working!")}
            >
              <Plus className="h-4 w-4 mr-2" />
              Create User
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
              System Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="text-primary h-8 w-8" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2">User Management System</h3>
              <p className="text-muted-foreground mb-6">
                Manage user accounts, roles, and permissions for your team
              </p>
              <Button 
                className="bg-primary hover:bg-primary/90" 
                data-testid="button-create-first-user"
                onClick={() => alert("User creation form will be implemented in the next phase. This button shows the navigation is working!")}
              >
                <Plus className="h-4 w-4 mr-2" />
                Create New User Account
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}