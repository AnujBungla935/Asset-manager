import { useGetMe, useGetSavedJobs } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";

export default function Dashboard() {
  const { data: user, isLoading: userLoading } = useGetMe();
  const { data: savedJobs, isLoading: jobsLoading } = useGetSavedJobs();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!userLoading && !user) {
      setLocation("/login");
    }
  }, [user, userLoading, setLocation]);

  if (userLoading) return <div className="p-12 text-center">Loading...</div>;
  if (!user) return null;

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Welcome, {user.name}</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <div className="bg-card border p-6 rounded-xl shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Account Info</h2>
            <div className="space-y-2 text-sm">
              <p><span className="text-muted-foreground">Email:</span> {user.email}</p>
              <p><span className="text-muted-foreground">Role:</span> {user.role}</p>
            </div>
          </div>
        </div>
        
        <div className="md:col-span-2">
          <div className="bg-card border p-6 rounded-xl shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Saved Jobs</h2>
            {jobsLoading ? (
              <p>Loading jobs...</p>
            ) : savedJobs && savedJobs.length > 0 ? (
              <div className="space-y-4">
                {savedJobs.map((job) => (
                  <div key={job.id} className="border p-4 rounded-lg flex justify-between items-center">
                    <div>
                      <h3 className="font-bold"><Link href={`/jobs/${job.id}`}>{job.title}</Link></h3>
                      <p className="text-sm text-muted-foreground">{job.organization}</p>
                    </div>
                    <Button asChild size="sm">
                      <Link href={`/jobs/${job.id}`}>View</Link>
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">You haven't saved any jobs yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
