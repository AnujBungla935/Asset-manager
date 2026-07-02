import { Link, useLocation } from "wouter";
import { useGetMe, useLogout } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Briefcase, Menu, X } from "lucide-react";
import { useState } from "react";

export function Navbar() {
  const [location] = useLocation();
  const { data: user, isLoading } = useGetMe();
  const logout = useLogout();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        localStorage.removeItem("token");
        window.location.href = "/";
      },
    });
  };

  const navLinks = [
    { href: "/", label: "Home", active: location === "/" },
    { href: "/jobs", label: "All Jobs", active: location.startsWith("/jobs") },
    { href: "/resume", label: "Submit Resume", active: location === "/resume" },
    { href: "/about", label: "About", active: location === "/about" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-primary font-bold text-xl tracking-tight">
          <Briefcase className="h-6 w-6 text-secondary" />
          <span>GovtJobs India</span>
        </Link>

        <nav className="hidden md:flex gap-6 items-center font-medium text-sm text-muted-foreground">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={l.active ? "text-primary font-semibold" : "hover:text-primary transition-colors"}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          {!isLoading && (
            user ? (
              <div className="flex items-center gap-4">
                <Link
                  href={user.role === "admin" ? "/admin" : "/dashboard"}
                  className="text-sm font-semibold hover:text-primary transition-colors"
                >
                  {user.name}
                </Link>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
              </div>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium hover:text-primary transition-colors">
                  Login
                </Link>
                <Button asChild size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                  <Link href="/register">Register</Link>
                </Button>
              </>
            )
          )}
        </div>

        <button
          className="md:hidden p-2 rounded-md text-muted-foreground hover:text-primary hover:bg-muted transition-colors"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t bg-background px-4 py-4 flex flex-col gap-3">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`text-sm font-medium py-1 ${l.active ? "text-primary font-semibold" : "text-muted-foreground hover:text-primary"}`}
              onClick={() => setMenuOpen(false)}
            >
              {l.label}
            </Link>
          ))}
          <div className="border-t pt-3 flex flex-col gap-3">
            {!isLoading && (
              user ? (
                <>
                  <Link
                    href={user.role === "admin" ? "/admin" : "/dashboard"}
                    className="text-sm font-semibold hover:text-primary transition-colors"
                    onClick={() => setMenuOpen(false)}
                  >
                    {user.name}
                  </Link>
                  <Button variant="outline" size="sm" onClick={handleLogout} className="w-full">
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="text-sm font-medium text-muted-foreground hover:text-primary"
                    onClick={() => setMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Button asChild size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground w-full">
                    <Link href="/register" onClick={() => setMenuOpen(false)}>
                      Register
                    </Link>
                  </Button>
                </>
              )
            )}
          </div>
        </div>
      )}
    </header>
  );
}
