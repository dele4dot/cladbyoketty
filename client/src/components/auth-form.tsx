import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema, loginSchema } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Eye, EyeOff, User, Mail, Lock, UserPlus, LogIn, Shirt, Calculator, Headphones, Crown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { z } from "zod";

type RegisterForm = z.infer<typeof insertUserSchema>;
type LoginForm = z.infer<typeof loginSchema>;

const roles = [
  { value: "tailor", label: "Tailor", icon: User, description: "View assigned jobs" },
  { value: "finance", label: "Finance", icon: Calculator, description: "Manage finances" },
  { value: "support", label: "Support", icon: Headphones, description: "Customer management" },
  { value: "admin", label: "Admin", icon: Crown, description: "Full access" },
] as const;

export function AuthForm() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { login, register: registerUser, isLoading } = useAuth();

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const registerSchema = insertUserSchema.extend({
    confirmPassword: insertUserSchema.shape.password,
  }).refine(data => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

  type RegisterFormWithConfirm = z.infer<typeof registerSchema>;

  const registerForm = useForm<RegisterFormWithConfirm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      fullName: "",
      role: undefined,
      confirmPassword: "",
    },
  });

  const onLoginSubmit = async (data: LoginForm) => {
    await login(data.email, data.password);
  };

  const onRegisterSubmit = async (data: RegisterFormWithConfirm) => {
    const { confirmPassword, ...userData } = data;
    await registerUser(userData);
  };

  return (
    <div className="gradient-bg min-h-screen flex items-center justify-center p-4">
      <Card className="glass-effect luxury-shadow w-full max-w-md">
        <CardContent className="p-8">
          {/* Brand Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-full mb-4">
              <Shirt className="text-white text-2xl" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">CladByOketty</h1>
            <p className="text-muted-foreground font-medium">Internal Platform</p>
          </div>

          {/* Mode Toggle */}
          <div className="flex bg-muted rounded-lg p-1 mb-6">
            <button
              onClick={() => setMode("login")}
              className={cn(
                "flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all",
                mode === "login"
                  ? "bg-background text-primary shadow-sm"
                  : "text-muted-foreground hover:text-primary"
              )}
              data-testid="tab-login"
            >
              Sign In
            </button>
            <button
              onClick={() => setMode("register")}
              className={cn(
                "flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all",
                mode === "register"
                  ? "bg-background text-primary shadow-sm"
                  : "text-muted-foreground hover:text-primary"
              )}
              data-testid="tab-register"
            >
              Sign Up
            </button>
          </div>

          {mode === "login" ? (
            <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-6">
              <h2 className="text-2xl font-semibold text-foreground text-center mb-6">Welcome Back</h2>
              
              <div className="space-y-2">
                <Label htmlFor="login-email">Email Address</Label>
                <div className="relative">
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="Enter your email"
                    className="pl-10 input-focus"
                    data-testid="input-login-email"
                    {...loginForm.register("email")}
                  />
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                </div>
                {loginForm.formState.errors.email && (
                  <p className="text-destructive text-sm">{loginForm.formState.errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="login-password">Password</Label>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    className="pl-10 pr-10 input-focus"
                    data-testid="input-login-password"
                    {...loginForm.register("password")}
                  />
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    data-testid="button-toggle-password"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {loginForm.formState.errors.password && (
                  <p className="text-destructive text-sm">{loginForm.formState.errors.password.message}</p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                disabled={isLoading}
                data-testid="button-login"
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary-foreground border-t-transparent" />
                ) : (
                  <>
                    <LogIn className="mr-2 h-4 w-4" />
                    Sign In
                  </>
                )}
              </Button>
            </form>
          ) : (
            <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-6">
              <h2 className="text-2xl font-semibold text-foreground text-center mb-6">Create Account</h2>
              
              <div className="space-y-2">
                <Label htmlFor="register-name">Full Name</Label>
                <div className="relative">
                  <Input
                    id="register-name"
                    type="text"
                    placeholder="Enter your full name"
                    className="pl-10 input-focus"
                    data-testid="input-register-name"
                    {...registerForm.register("fullName")}
                  />
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                </div>
                {registerForm.formState.errors.fullName && (
                  <p className="text-destructive text-sm">{registerForm.formState.errors.fullName.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="register-email">Email Address</Label>
                <div className="relative">
                  <Input
                    id="register-email"
                    type="email"
                    placeholder="Enter your email"
                    className="pl-10 input-focus"
                    data-testid="input-register-email"
                    {...registerForm.register("email")}
                  />
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                </div>
                {registerForm.formState.errors.email && (
                  <p className="text-destructive text-sm">{registerForm.formState.errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="register-password">Password</Label>
                <div className="relative">
                  <Input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    className="pl-10 pr-10 input-focus"
                    data-testid="input-register-password"
                    {...registerForm.register("password")}
                  />
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    data-testid="button-toggle-register-password"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Password must be at least 8 characters with uppercase, lowercase, and numbers
                </p>
                {registerForm.formState.errors.password && (
                  <p className="text-destructive text-sm">{registerForm.formState.errors.password.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="register-confirm-password">Confirm Password</Label>
                <div className="relative">
                  <Input
                    id="register-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    className="pl-10 pr-10 input-focus"
                    data-testid="input-register-confirm-password"
                    {...registerForm.register("confirmPassword")}
                  />
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    data-testid="button-toggle-confirm-password"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {registerForm.formState.errors.confirmPassword && (
                  <p className="text-destructive text-sm">{registerForm.formState.errors.confirmPassword.message}</p>
                )}
              </div>

              <div className="space-y-3">
                <Label>Select Your Role</Label>
                <div className="grid grid-cols-2 gap-3">
                  {roles.map((role) => {
                    const Icon = role.icon;
                    const isSelected = registerForm.watch("role") === role.value;
                    return (
                      <div
                        key={role.value}
                        onClick={() => registerForm.setValue("role", role.value)}
                        className={cn(
                          "role-card border rounded-lg p-3 cursor-pointer transition-all",
                          isSelected
                            ? "selected border-primary bg-primary/5"
                            : "border-border hover:border-primary hover:bg-primary/5"
                        )}
                        data-testid={`role-${role.value}`}
                      >
                        <div className="text-center">
                          <Icon className="text-primary mx-auto mb-1 h-5 w-5" />
                          <div className="text-sm font-medium text-foreground">{role.label}</div>
                          <div className="text-xs text-muted-foreground">{role.description}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {registerForm.formState.errors.role && (
                  <p className="text-destructive text-sm">{registerForm.formState.errors.role.message}</p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                disabled={isLoading}
                data-testid="button-register"
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary-foreground border-t-transparent" />
                ) : (
                  <>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Create Account
                  </>
                )}
              </Button>
            </form>
          )}

          {/* Footer */}
          <div className="mt-8 text-center text-xs text-muted-foreground">
            <p>© 2025 CladByOketty. All rights reserved.</p>
            <p className="mt-1">Secure authentication powered by JWT</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
