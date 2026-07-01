import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useResetPassword } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Helmet } from "react-helmet-async";

export default function ResetPassword() {
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [success, setSuccess] = useState(false);
  const resetPasswordMutation = useResetPassword();
  const { toast } = useToast();

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('token');
    if (t) setToken(t);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast({ title: "Passwords do not match", variant: "destructive" });
      return;
    }
    if (!token) {
      toast({ title: "Invalid or missing token", variant: "destructive" });
      return;
    }

    resetPasswordMutation.mutate({ data: { token, password } }, {
      onSuccess: () => {
        setSuccess(true);
      },
      onError: () => {
        toast({ title: "Invalid or expired token", variant: "destructive" });
      }
    });
  };

  return (
    <div className="container mx-auto px-4 py-24 max-w-md">
      <Helmet>
        <title>Reset Password — GovtJobs India</title>
        <meta name="description" content="Set a new password for your GovtJobs India account." />
      </Helmet>
      <div className="bg-card border p-8 rounded-xl shadow-sm">
        <h1 className="text-2xl font-bold mb-6 text-center">Reset Password</h1>
        
        {success ? (
          <div className="text-center">
            <div className="bg-green-50 text-green-700 border border-green-200 p-4 rounded-lg mb-6 text-sm">
              Your password has been successfully reset.
            </div>
            <Link href="/login" className="text-primary hover:underline font-medium">Proceed to Login</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">New Password</Label>
              <Input id="password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input id="confirmPassword" type="password" required minLength={8} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
            </div>
            <Button type="submit" className="w-full" disabled={resetPasswordMutation.isPending || !token}>
              {resetPasswordMutation.isPending ? "Resetting..." : "Reset Password"}
            </Button>
            
            {!token && (
              <p className="text-destructive text-sm text-center mt-2">
                No reset token found. <Link href="/forgot-password" className="underline">Request a new link</Link>.
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}