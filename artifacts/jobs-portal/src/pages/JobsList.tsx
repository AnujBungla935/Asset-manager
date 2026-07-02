import { Link, useSearch } from "wouter";
import { useListJobs, useListCategories } from "@workspace/api-client-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, MapPin, CalendarDays, GraduationCap, Search, Filter } from "lucide-react";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";

export default function JobsList() {
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);

  const [search, setSearch] = useState(params.get("search") ?? "");
  const [category, setCategory] = useState<string>(params.get("category") ?? "all");
  const [location, setLocation] = useState(params.get("location") ?? "");
  const [page, setPage] = useState(1);

  // Applied filter state (only updated on "Apply Filters" or initial load)
  const [appliedSearch, setAppliedSearch] = useState(search);
  const [appliedCategory, setAppliedCategory] = useState(category);
  const [appliedLocation, setAppliedLocation] = useState(location);

  // Sync URL params on first load
  useEffect(() => {
    const p = new URLSearchParams(searchString);
    const s = p.get("search") ?? "";
    const c = p.get("category") ?? "all";
    const l = p.get("location") ?? "";
    setSearch(s); setAppliedSearch(s);
    setCategory(c); setAppliedCategory(c);
    setLocation(l); setAppliedLocation(l);
    setPage(1);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { data: categories } = useListCategories();

  const { data, isLoading } = useListJobs({
    page,
    limit: 10,
    search: appliedSearch || undefined,
    category: appliedCategory !== "all" ? appliedCategory : undefined,
    location: appliedLocation || undefined,
  });

  const handleApplyFilters = () => {
    setAppliedSearch(search);
    setAppliedCategory(category);
    setAppliedLocation(location);
    setPage(1);
  };

  const handleClearFilters = () => {
    setSearch(""); setAppliedSearch("");
    setCategory("all"); setAppliedCategory("all");
    setLocation(""); setAppliedLocation("");
    setPage(1);
  };

  const hasActiveFilters = appliedSearch || appliedCategory !== "all" || appliedLocation;

  return (
    <div className="container mx-auto px-4 py-12">
      <Helmet>
        <title>Browse Government & PSU Jobs — GovtJobs India</title>
        <meta name="description" content="Search and filter the latest government and PSU job vacancies across India." />
        <meta property="og:title" content="Browse Government & PSU Jobs — GovtJobs India" />
        <meta property="og:description" content="Search and filter the latest government and PSU job vacancies across India." />
        <meta property="og:type" content="website" />
      </Helmet>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Browse Jobs</h1>
          <p className="text-muted-foreground mt-1">Find the best government and PSU jobs</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-card border rounded-xl p-6 shadow-sm sticky top-24">
            <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <Filter className="h-5 w-5 text-secondary" />
              Filters
            </h2>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Keywords..."
                    className="pl-9"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleApplyFilters()}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Category</label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories?.map(c => (
                      <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Location</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="City or state..."
                    className="pl-9"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleApplyFilters()}
                  />
                </div>
              </div>

              <Button className="w-full mt-4" onClick={handleApplyFilters}>Apply Filters</Button>
              {hasActiveFilters && (
                <Button variant="ghost" className="w-full text-muted-foreground" onClick={handleClearFilters}>
                  Clear Filters
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 space-y-4">
          {isLoading ? (
            Array(5).fill(0).map((_, i) => (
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
          ) : data?.jobs.length === 0 ? (
            <div className="text-center py-20 bg-card border rounded-xl">
              <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
              <h3 className="text-xl font-semibold mb-2">No jobs found</h3>
              <p className="text-muted-foreground">Try adjusting your filters to find what you're looking for.</p>
              <Button variant="outline" className="mt-6" onClick={handleClearFilters}>
                Clear Filters
              </Button>
            </div>
          ) : (
            <>
              <div className="mb-4 text-sm text-muted-foreground">
                Showing {data?.jobs.length} of {data?.total} jobs
              </div>
              {data?.jobs.map((job, i) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  key={job.id}
                  className="group flex flex-col md:flex-row gap-6 p-6 border rounded-xl bg-card hover:border-secondary/50 hover:shadow-md transition-all relative overflow-hidden"
                >
                  <div className="w-16 h-16 bg-muted rounded-xl flex items-center justify-center shrink-0 border border-border">
                    <Building2 className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                          <Link href={`/jobs/${job.id}`}>{job.title}</Link>
                        </h3>
                        <p className="text-base font-medium text-muted-foreground">{job.organization}</p>
                      </div>
                      {job.totalVacancies && (
                        <div className="bg-primary/5 text-primary text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap hidden sm:block">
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
                </motion.div>
              ))}

              {data && data.totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                  <Button
                    variant="outline"
                    disabled={page === 1}
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <div className="flex items-center px-4 text-sm font-medium">
                    Page {page} of {data.totalPages}
                  </div>
                  <Button
                    variant="outline"
                    disabled={page === data.totalPages}
                    onClick={() => setPage(p => Math.min(data.totalPages, p + 1))}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
