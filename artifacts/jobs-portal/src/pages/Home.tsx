import { Link, useLocation } from "wouter";
import { useListFeaturedJobs } from "@workspace/api-client-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Search, Building2, MapPin, CalendarDays, Briefcase, GraduationCap, ChevronRight, Award } from "lucide-react";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { Helmet } from "react-helmet-async";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [, setLocation] = useLocation();
  const { data: featuredJobs, isLoading } = useListFeaturedJobs();

  const CATEGORIES = [
    { name: "Government Jobs", slug: "government-jobs" },
    { name: "PSU Jobs", slug: "psu-jobs" },
    { name: "Banking Jobs", slug: "banking-jobs" },
    { name: "Railway Jobs", slug: "railway-jobs" },
    { name: "Defence Jobs", slug: "defence-jobs" },
    { name: "SSC", slug: "ssc" },
    { name: "UPSC", slug: "upsc" },
    { name: "State Govt Jobs", slug: "state-government-jobs" },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setLocation(q ? `/jobs?search=${encodeURIComponent(q)}` : "/jobs");
  };

  return (
    <div className="flex-1 w-full">
      <Helmet>
        <title>Govt & PSU Jobs Portal — GovtJobs India</title>
        <meta name="description" content="Discover the latest Government, PSU, Banking, and Defence job notifications across India. Official, verified, and updated daily." />
        <meta property="og:title" content="Govt & PSU Jobs Portal — GovtJobs India" />
        <meta property="og:description" content="Discover the latest Government, PSU, Banking, and Defence job notifications across India." />
        <meta property="og:type" content="website" />
      </Helmet>
      {/* Hero Section */}
      <section className="relative bg-primary text-primary-foreground py-24 overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
        <div className="container mx-auto px-4 relative z-10 flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl"
          >
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight text-white">
              Your Gateway to <span className="text-secondary">Stable & Secure</span> Careers
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/80 mb-10">
              Discover the latest Government, PSU, Banking, and Defence job notifications across India. Official, verified, and updated daily.
            </p>

            <form
              onSubmit={handleSearch}
              className="bg-white/10 p-2 rounded-xl backdrop-blur-sm border border-white/20 flex flex-col sm:flex-row gap-2 max-w-2xl mx-auto shadow-2xl"
            >
              <div className="relative flex-1 flex items-center bg-white rounded-lg px-3 py-1">
                <Search className="h-5 w-5 text-muted-foreground mr-2 shrink-0" />
                <input
                  type="text"
                  placeholder="Job title, department, or keyword"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent border-none text-foreground outline-none focus:ring-0 py-2 h-full text-base"
                />
              </div>
              <Button type="submit" size="lg" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground text-base h-auto py-3 px-8 rounded-lg shrink-0">
                Search Jobs
              </Button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">Browse by Category</h2>
            <p className="text-muted-foreground">Find opportunities that match your career goals and qualifications.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {CATEGORIES.map((cat, i) => (
              <motion.div
                key={cat.slug}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
              >
                <Link
                  href={`/jobs?category=${cat.slug}`}
                  className="group flex flex-col items-center justify-center p-6 bg-card border border-border rounded-xl hover:border-secondary hover:shadow-lg transition-all text-center h-full"
                >
                  <div className="w-12 h-12 bg-primary/5 text-primary rounded-full flex items-center justify-center mb-4 group-hover:bg-secondary group-hover:text-secondary-foreground transition-colors">
                    <Briefcase className="w-6 h-6" />
                  </div>
                  <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">{cat.name}</h3>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="py-20">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-2 flex items-center gap-2">
                <Award className="h-8 w-8 text-secondary" />
                Latest Featured Jobs
              </h2>
              <p className="text-muted-foreground">Top handpicked opportunities open for application right now.</p>
            </div>
            <Button variant="ghost" asChild className="hidden sm:flex text-primary hover:text-primary/80">
              <Link href="/jobs">View All <ChevronRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>

          <div className="grid gap-6">
            {isLoading ? (
              Array(3).fill(0).map((_, i) => (
                <div key={i} className="flex flex-col md:flex-row gap-6 p-6 border rounded-xl bg-card animate-pulse">
                  <Skeleton className="h-16 w-16 rounded-lg" />
                  <div className="flex-1 space-y-3">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <div className="flex gap-4 pt-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </div>
                </div>
              ))
            ) : featuredJobs?.map((job) => (
              <div key={job.id} className="group flex flex-col md:flex-row gap-6 p-6 border rounded-xl bg-card hover:shadow-md transition-shadow relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-secondary scale-y-0 group-hover:scale-y-100 transition-transform origin-bottom"></div>
                <div className="w-16 h-16 bg-muted rounded-xl flex items-center justify-center shrink-0 border border-border">
                  <Building2 className="h-8 w-8 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                        <Link href={`/jobs/${job.id}`}>{job.title}</Link>
                      </h3>
                      <p className="text-lg font-medium text-muted-foreground">{job.organization}</p>
                    </div>
                    {job.totalVacancies && (
                      <div className="bg-primary/5 text-primary text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap">
                        {job.totalVacancies} Posts
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {job.location}</div>
                    {job.qualification && <div className="flex items-center gap-1"><GraduationCap className="h-4 w-4" /> {job.qualification}</div>}
                    <div className="flex items-center gap-1 text-destructive font-medium"><CalendarDays className="h-4 w-4" /> Last Date: {new Date(job.lastDate).toLocaleDateString()}</div>
                  </div>
                </div>
                <div className="flex items-center shrink-0 pt-4 md:pt-0">
                  <Button asChild className="w-full md:w-auto">
                    <Link href={`/jobs/${job.id}`}>View Details</Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 text-center sm:hidden">
            <Button variant="outline" asChild className="w-full">
              <Link href="/jobs">View All Jobs</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
