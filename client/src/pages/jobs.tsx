import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowLeft, Plus, Calendar } from "lucide-react";

export default function Jobs() {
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
              <h1 className="text-xl font-bold text-foreground">
                {user.role === "tailor" ? "My Jobs" : "Job Management"}
              </h1>
            </div>
            
            {(user.role === "admin" || user.role === "finance") && (
              <Button 
                className="bg-primary hover:bg-primary/90" 
                data-testid="button-create-job"
                onClick={() => alert("Job creation form will be implemented in the next phase. This button shows the navigation is working!")}
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Job
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="mr-2 h-5 w-5" />
              {user.role === "tailor" ? "My Assigned Jobs" : "All Jobs"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Calendar className="text-primary h-8 w-8" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2">
                {user.role === "tailor" ? "No jobs assigned yet" : "No jobs created yet"}
              </h3>
              <p className="text-muted-foreground mb-6">
                {user.role === "tailor" 
                  ? "Your assigned tailoring jobs will appear here"
                  : "Start managing your tailoring jobs and track progress"
                }
              </p>
              {(user.role === "admin" || user.role === "finance") && (
                <Button 
                  className="bg-primary hover:bg-primary/90" 
                  data-testid="button-create-first-job"
                  onClick={() => alert("Job creation form will be implemented in the next phase. This button shows the navigation is working!")}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Job
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}