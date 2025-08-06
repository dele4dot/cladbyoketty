import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { 
  Shirt, 
  DollarSign, 
  FileText, 
  Users, 
  TrendingUp,
  LogOut,
  BarChart3,
  PieChart,
  Calendar
} from "lucide-react";

export default function Dashboard() {
  const { user, logout } = useAuth();

  if (!user) return null;

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin": return "bg-purple-100 text-purple-800";
      case "finance": return "bg-green-100 text-green-800";
      case "support": return "bg-blue-100 text-blue-800";
      case "tailor": return "bg-orange-100 text-orange-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="bg-background border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center mr-3">
                <Shirt className="text-primary-foreground h-5 w-5" />
              </div>
              <h1 className="text-xl font-bold text-foreground">CladByOketty Dashboard</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <Avatar>
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {getInitials(user.fullName)}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-foreground" data-testid="text-username">
                    {user.fullName}
                  </p>
                  <Badge className={getRoleColor(user.role)} data-testid="badge-role">
                    {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                  </Badge>
                </div>
              </div>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="text-muted-foreground hover:text-foreground"
                data-testid="button-logout"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline ml-2">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">
            Welcome back, {user.fullName}!
          </h2>
          <p className="text-muted-foreground">
            Here's what's happening with your CladByOketty operations today.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <DollarSign className="text-green-600 h-6 w-6" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-revenue">
                    $0.00
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FileText className="text-blue-600 h-6 w-6" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-muted-foreground">Pending Invoices</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-invoices">
                    0
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <Calendar className="text-yellow-600 h-6 w-6" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-muted-foreground">Active Jobs</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-jobs">
                    0
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Users className="text-purple-600 h-6 w-6" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-muted-foreground">Customers</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-customers">
                    0
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Role-Based Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="mr-2 h-5 w-5" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {user.role === "admin" && (
                  <>
                    <Link to="/invoices">
                      <Button variant="outline" className="w-full justify-start" data-testid="action-create-invoice">
                        <FileText className="mr-2 h-4 w-4" />
                        Create New Invoice
                      </Button>
                    </Link>
                    <Link to="/users">
                      <Button variant="outline" className="w-full justify-start" data-testid="action-manage-users">
                        <Users className="mr-2 h-4 w-4" />
                        Manage Users
                      </Button>
                    </Link>
                    <Link to="/reports">
                      <Button variant="outline" className="w-full justify-start" data-testid="action-view-reports">
                        <BarChart3 className="mr-2 h-4 w-4" />
                        View Reports
                      </Button>
                    </Link>
                    <Link to="/customers">
                      <Button variant="outline" className="w-full justify-start" data-testid="action-manage-customers">
                        <Users className="mr-2 h-4 w-4" />
                        Manage Customers
                      </Button>
                    </Link>
                    <Link to="/jobs">
                      <Button variant="outline" className="w-full justify-start" data-testid="action-manage-jobs">
                        <Calendar className="mr-2 h-4 w-4" />
                        Manage Jobs
                      </Button>
                    </Link>
                  </>
                )}
                
                {user.role === "finance" && (
                  <>
                    <Link to="/invoices">
                      <Button variant="outline" className="w-full justify-start" data-testid="action-create-invoice">
                        <FileText className="mr-2 h-4 w-4" />
                        Create New Invoice
                      </Button>
                    </Link>
                    <Link to="/invoices">
                      <Button variant="outline" className="w-full justify-start" data-testid="action-track-payments">
                        <DollarSign className="mr-2 h-4 w-4" />
                        Track Payments
                      </Button>
                    </Link>
                    <Link to="/reports">
                      <Button variant="outline" className="w-full justify-start" data-testid="action-financial-reports">
                        <PieChart className="mr-2 h-4 w-4" />
                        Financial Reports
                      </Button>
                    </Link>
                    <Link to="/jobs">
                      <Button variant="outline" className="w-full justify-start" data-testid="action-view-jobs">
                        <Calendar className="mr-2 h-4 w-4" />
                        View Jobs
                      </Button>
                    </Link>
                  </>
                )}
                
                {user.role === "support" && (
                  <>
                    <Link to="/customers">
                      <Button variant="outline" className="w-full justify-start" data-testid="action-add-customer">
                        <Users className="mr-2 h-4 w-4" />
                        Add Customer
                      </Button>
                    </Link>
                    <Link to="/customers">
                      <Button variant="outline" className="w-full justify-start" data-testid="action-view-customers">
                        <Users className="mr-2 h-4 w-4" />
                        View Customers
                      </Button>
                    </Link>
                  </>
                )}
                
                {user.role === "tailor" && (
                  <>
                    <Link to="/jobs">
                      <Button variant="outline" className="w-full justify-start" data-testid="action-view-jobs">
                        <Calendar className="mr-2 h-4 w-4" />
                        View My Jobs
                      </Button>
                    </Link>
                    <Link to="/jobs">
                      <Button variant="outline" className="w-full justify-start" data-testid="action-update-status">
                        <TrendingUp className="mr-2 h-4 w-4" />
                        Update Job Status
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <p className="text-muted-foreground">No recent activity to display</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Your activity will appear here once you start using the platform
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Getting Started */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Getting Started</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <FileText className="text-primary h-6 w-6" />
                </div>
                <h3 className="font-medium mb-2">Create Your First Invoice</h3>
                <p className="text-sm text-muted-foreground">
                  Start by creating invoices for your customers
                </p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Users className="text-primary h-6 w-6" />
                </div>
                <h3 className="font-medium mb-2">Add Customers</h3>
                <p className="text-sm text-muted-foreground">
                  Build your customer database for easy management
                </p>
              </div>
              
              <div className="text-center p-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Calendar className="text-primary h-6 w-6" />
                </div>
                <h3 className="font-medium mb-2">Track Jobs</h3>
                <p className="text-sm text-muted-foreground">
                  Monitor your tailoring jobs and deadlines
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
