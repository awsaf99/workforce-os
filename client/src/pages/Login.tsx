import { useAuth } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Redirect, Link } from "wouter";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { useState } from "react";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

const DEMO_ACCOUNTS = [
  { username: "founder", role: "Admin", icon: "🛡️" },
  { username: "sarah_hr", role: "HR", icon: "👥" },
  { username: "mike_cto", role: "Employee", icon: "💻" },
];

export default function Login() {
  const { user, login, isLoggingIn } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
  });

  if (user) {
    return <Redirect to="/" />;
  }

  const onSubmit = (data: z.infer<typeof loginSchema>) => {
    login(data);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary/30 p-4">
      <div className="w-full max-w-md space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary/30">
            <span className="text-primary-foreground font-bold text-2xl font-display">S</span>
          </div>
          <h1 className="text-3xl font-bold font-display text-foreground tracking-tight">Welcome back</h1>
          <p className="text-muted-foreground">Sign in to your workforce account</p>
        </div>

        <Card className="border-border shadow-xl shadow-black/5">
          <CardHeader>
            <CardTitle>Login</CardTitle>
            <CardDescription>Enter your credentials to access the system</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input 
                  id="username" 
                  {...form.register("username")} 
                  placeholder="admin" 
                  className="bg-secondary/50"
                />
                {form.formState.errors.username && (
                  <p className="text-sm text-destructive">{form.formState.errors.username.message}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input 
                    id="password" 
                    type={showPassword ? "text" : "password"} 
                    {...form.register("password")} 
                    placeholder="••••••••" 
                    className="bg-secondary/50 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {form.formState.errors.password && (
                  <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>
                )}
              </div>

              <Button 
                type="submit" 
                className="w-full h-11 text-base shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all"
                disabled={isLoggingIn}
              >
                {isLoggingIn ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : "Sign In"}
              </Button>
            </form>

            <div className="space-y-4">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">Or demo accounts</span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2">
                {DEMO_ACCOUNTS.map((account) => (
                  <Button
                    key={account.username}
                    type="button"
                    variant="outline"
                    className="justify-start h-12 bg-secondary/30 hover:bg-secondary/50 border-border/50 transition-colors group"
                    onClick={() => {
                      form.setValue("username", account.username);
                      form.setValue("password", "password");
                    }}
                  >
                    <span className="mr-3 text-lg">{account.icon}</span>
                    <div className="text-left">
                      <div className="text-sm font-semibold">{account.role}</div>
                      <div className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">
                        User: {account.username}
                      </div>
                    </div>
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
          <div className="px-6 pb-6 text-center">
            <p className="text-sm text-muted-foreground">
              Don't have an account?{" "}
              <Link href="/register" className="text-primary hover:underline font-medium">
                Sign Up
              </Link>
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
