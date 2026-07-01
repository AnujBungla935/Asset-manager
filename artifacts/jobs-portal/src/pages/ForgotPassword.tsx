import { useState } from "react";
import { Link } from "wouter";
import { useForgotPassword } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Helmet } from "react-helmet-async";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [success, setSuccess] = useState(false);
  const forgotPasswordMutation = useForgotPassword();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    forgotPasswordMutation.mutate({ data: { email } }, {
      onSuccess: () => {
        setSuccess(true);
      },
      onError: () => {
        toast({ title: "Failed to send reset link", variant: "destructive" });
      }
    });
  };

  return (
    <div className="container mx-auto px-4 py-24 max-w-md">
      <Helmet>
        <title>Forgot Password — GovtJobs India</title>
        <meta name="description" content="Reset your GovtJobs India account password." />
      </Helmet>
      <div className="bg-card border p-8 rounded-xl shadow-sm">
        <h1 className="text-2xl font-bold mb-6 text-center">Forgot Password</h1>
        {success ? (
          <div className="bg-green-50 text-green-700 border border-green-200 p-4 rounded-lg mb-6 text-center text-sm">
            If that email is registered, you'll receive reset instructions shortly.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 mb-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <Button type="submit" className="w-full" disabled={forgotPasswordMutation.isPending}>
              {forgotPasswordMutation.isPending ? "Sending..." : "Send Reset Link"}
            </Button>
          </form>
        )}
        <div className="text-center text-sm text-muted-foreground">
          <Link href="/login" className="hover:text-primary underline">Back to Login</Link>
        </div>
      </div>
    </div>
  );
}