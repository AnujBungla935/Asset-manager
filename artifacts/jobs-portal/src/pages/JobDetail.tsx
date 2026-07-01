import { useGetJob, getGetJobQueryKey } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, MapPin, CalendarDays, GraduationCap, Briefcase, IndianRupee, FileText, Link as LinkIcon, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Helmet } from "react-helmet-async";

export default function JobDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0");
  
  const { data: job, isLoading } = useGetJob(id, {
    query: {
      enabled: !!id,
      queryKey: getGetJobQueryKey(id)
    }
  });

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: job?.title,
          text: `Check out this job at ${job?.organization}`,
          url: window.location.href,
        });
      } catch (error) {
        console.error("Error sharing:", error);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 animate-pulse space-y-8">
        <Skeleton className="h-12 w-3/4 max-w-2xl" />
        <Skeleton className="h-6 w-1/2" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h2 className="text-2xl font-bold">Job not found</h2>
        <p className="text-muted-foreground mt-2">The job posting you are looking for does not exist or has been removed.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <Helmet>
        <title>{job.title} at {job.organization} — GovtJobs India</title>
        <meta name="description" content={job.description ? job.description.substring(0, 150) : `${job.title} at ${job.organization}`} />
        <meta property="og:title" content={`${job.title} at ${job.organization}`} />
        <meta property="og:description" content={job.description ? job.description.substring(0, 150) : `${job.title} at ${job.organization}`} />
        <meta property="og:type" content="article" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "JobPosting",
          "title": job.title,
          "description": job.description ?? `${job.title} at ${job.organization}`,
          "hiringOrganization": { "@type": "Organization", "name": job.organization },
          "jobLocation": { "@type": "Place", "address": { "@type": "PostalAddress", "addressLocality": job.location, "addressCountry": "IN" } },
          "datePosted": job.postedDate,
          "validThrough": job.lastDate,
          "employmentType": "FULL_TIME",
          "baseSalary": job.salaryMin ? { "@type": "MonetaryAmount", "currency": "INR", "value": { "@type": "QuantitativeValue", "minValue": job.salaryMin, "maxValue": job.salaryMax, "unitText": "YEAR" } } : undefined,
        })}</script>
      </Helmet>
      <div className="bg-card border rounded-xl overflow-hidden shadow-sm mb-8">
        <div className="bg-primary/5 border-b p-8">
          <div className="flex flex-col md:flex-row justify-between items-start gap-6">
            <div className="flex gap-6">
              <div className="hidden sm:flex w-20 h-20 bg-background rounded-xl items-center justify-center shrink-0 border border-border shadow-sm">
                <Building2 className="h-10 w-10 text-muted-foreground" />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold text-foreground mb-2">{job.title}</h1>
                <p className="text-xl font-medium text-primary mb-1">{job.organization}</p>
                {job.department && <p className="text-muted-foreground">{job.department}</p>}
                
                <div className="flex flex-wrap gap-3 mt-4">
                  <div className="bg-background border rounded-full px-3 py-1 text-sm font-medium flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-muted-foreground" /> {job.location}
                  </div>
                  <div className="bg-destructive/10 text-destructive border border-destructive/20 rounded-full px-3 py-1 text-sm font-medium flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4" /> Last Date: {new Date(job.lastDate).toLocaleDateString()}
                  </div>
                  {job.totalVacancies && (
                    <div className="bg-secondary/10 text-secondary-foreground border border-secondary/20 rounded-full px-3 py-1 text-sm font-medium flex items-center gap-1.5">
                      <Briefcase className="h-4 w-4" /> {job.totalVacancies} Vacancies
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex flex-col gap-3 w-full md:w-auto shrink-0">
              {job.applicationLink && (
                <Button size="lg" className="w-full text-lg shadow-md" onClick={() => window.open(job.applicationLink!, "_blank")}>
                  Apply Now
                </Button>
              )}
              <Button size="lg" variant="outline" className="w-full" onClick={handleShare}>
                <Share2 className="mr-2 h-4 w-4" /> Share Job
              </Button>
            </div>
          </div>
        </div>

        <div className="p-8">
          <h2 className="text-xl font-bold mb-6 border-b pb-2">Job Details</h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8 mb-10">
            {job.qualification && (
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground flex items-center gap-2 mb-1">
                  <GraduationCap className="h-4 w-4" /> Qualification
                </h3>
                <p className="font-medium text-foreground">{job.qualification}</p>
              </div>
            )}
            
            {job.experience && (
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground flex items-center gap-2 mb-1">
                  <Briefcase className="h-4 w-4" /> Experience
                </h3>
                <p className="font-medium text-foreground">{job.experience}</p>
              </div>
            )}
            
            {(job.salaryMin || job.salaryText) && (
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground flex items-center gap-2 mb-1">
                  <IndianRupee className="h-4 w-4" /> Salary
                </h3>
                <p className="font-medium text-foreground">
                  {job.salaryText || `₹${job.salaryMin?.toLocaleString()} - ₹${job.salaryMax?.toLocaleString()}`}
                </p>
              </div>
            )}
            
            <div>
              <h3 className="text-sm font-semibold text-muted-foreground flex items-center gap-2 mb-1">
                <CalendarDays className="h-4 w-4" /> Posted Date
              </h3>
              <p className="font-medium text-foreground">{new Date(job.postedDate).toLocaleDateString()}</p>
            </div>
          </div>
          
          {job.description && (
            <div className="mb-10">
              <h2 className="text-xl font-bold mb-4 border-b pb-2">Description</h2>
              <div className="prose max-w-none text-muted-foreground">
                <p className="whitespace-pre-line">{job.description}</p>
              </div>
            </div>
          )}

          <div className="bg-muted/50 p-6 rounded-xl border border-border">
            <h2 className="text-lg font-bold mb-4">Official Links</h2>
            <div className="flex flex-col gap-3">
              {job.officialWebsite && (
                <a href={job.officialWebsite} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-primary hover:underline font-medium">
                  <LinkIcon className="h-4 w-4" /> Official Website
                </a>
              )}
              {job.notificationPdf && (
                <a href={job.notificationPdf} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-primary hover:underline font-medium">
                  <FileText className="h-4 w-4" /> Official Notification PDF
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
