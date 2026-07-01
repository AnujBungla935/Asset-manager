import { Link, useLocation } from "wouter";
import { useGetMe, useLogout } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Briefcase } from "lucide-react";

export function Navbar() {
  const [location, setLocation] = useLocation();
  const { data: user, isLoading } = useGetMe();
  const logout = useLogout();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        localStorage.removeItem("token");
        window.location.href = "/";
      }
    });
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-primary font-bold text-xl tracking-tight">
          <Briefcase className="h-6 w-6 text-secondary" />
          <span>GovtJobs India</span>
        </Link>
        <nav className="hidden md:flex gap-6 items-center font-medium text-sm text-muted-foreground">
          <Link href="/" className={location === "/" ? "text-primary font-semibold" : "hover:text-primary transition-colors"}>Home</Link>
          <Link href="/jobs" className={location.startsWith("/jobs") ? "text-primary font-semibold" : "hover:text-primary transition-colors"}>All Jobs</Link>
          <Link href="/resume" className={location === "/resume" ? "text-primary font-semibold" : "hover:text-primary transition-colors"}>Submit Resume</Link>
          <Link href="/about" className={location === "/about" ? "text-primary font-semibold" : "hover:text-primary transition-colors"}>About</Link>
        </nav>
        <div className="flex items-center gap-4">
          {!isLoading && (
            user ? (
              <div className="flex items-center gap-4">
                <Link href={user.role === "admin" ? "/admin" : "/dashboard"} className="text-sm font-semibold hover:text-primary transition-colors">
                  {user.name}
                </Link>
                <Button variant="outline" size="sm" onClick={handleLogout}>Logout</Button>
              </div>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium hover:text-primary transition-colors">Login</Link>
                <Button asChild size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                  <Link href="/register">Register</Link>
                </Button>
              </>
            )
          )}
        </div>
      </div>
    </header>
  );
}
