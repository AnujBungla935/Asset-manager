import { Link } from "wouter";
import { Briefcase, Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground pt-16 pb-8 border-t border-primary/20">
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
        <div className="space-y-4">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <Briefcase className="h-6 w-6 text-secondary" />
            <span>GovtJobs India</span>
          </Link>
          <p className="text-primary-foreground/70 text-sm leading-relaxed max-w-xs">
            Your most trusted portal for Government and Public Sector Undertaking (PSU) job vacancies across India. We bring life-changing opportunities to your fingertips.
          </p>
        </div>
        
        <div>
          <h3 className="font-semibold text-lg mb-4 text-white">Quick Links</h3>
          <ul className="space-y-2 text-sm text-primary-foreground/70">
            <li><Link href="/jobs" className="hover:text-white transition-colors">Latest Jobs</Link></li>
            <li><Link href="/jobs?category=upsc" className="hover:text-white transition-colors">UPSC Jobs</Link></li>
            <li><Link href="/jobs?category=banking" className="hover:text-white transition-colors">Banking Jobs</Link></li>
            <li><Link href="/resume" className="hover:text-white transition-colors">Submit Resume</Link></li>
          </ul>
        </div>
        
        <div>
          <h3 className="font-semibold text-lg mb-4 text-white">Legal</h3>
          <ul className="space-y-2 text-sm text-primary-foreground/70">
            <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
            <li><Link href="/disclaimer" className="hover:text-white transition-colors">Disclaimer</Link></li>
            <li><Link href="/cookie-policy" className="hover:text-white transition-colors">Cookie Policy</Link></li>
            <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-lg mb-4 text-white">Contact Us</h3>
          <ul className="space-y-3 text-sm text-primary-foreground/70">
            <li className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-secondary shrink-0" />
              <span>123 Civic Center Marg, Connaught Place, New Delhi 110001</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-secondary shrink-0" />
              <span>support@govtjobs.in</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="h-5 w-5 text-secondary shrink-0" />
              <span>1800-123-4567 (Toll Free)</span>
            </li>
          </ul>
        </div>
      </div>
      
      <div className="container mx-auto px-4 pt-8 border-t border-primary-foreground/10 text-center text-sm text-primary-foreground/50">
        <p>&copy; {new Date().getFullYear()} GovtJobs India. All rights reserved. This is not an official government website.</p>
      </div>
    </footer>
  );
}
