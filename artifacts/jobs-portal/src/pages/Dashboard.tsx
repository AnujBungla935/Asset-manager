import { useGetMe, useGetSavedJobs, useUpdateMe, getGetMeQueryKey } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useEffect, useState, useRef } from "react";
import { BellRing } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

const JOB_CATEGORIES = [
  "Government Jobs",
  "PSU Jobs",
  "Banking Jobs",
  "Railway Jobs",
  "Defence Jobs",
  "SSC",
  "UPSC",
  "State Government Jobs"
];

export default function Dashboard() {
  const { data: user, isLoading: userLoading } = useGetMe();
  const { data: savedJobs, isLoading: jobsLoading } = useGetSavedJobs();
  const updateMe = useUpdateMe();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [alertsEnabled, setAlertsEnabled] = useState(false);
  const [preferredCategory, setPreferredCategory] = useState<string>("");
  const isInitialized = useRef(false);

  useEffect(() => {
    if (!userLoading && !user) {
      setLocation("/login");
    }
  }, [user, userLoading, setLocation]);

  useEffect(() => {
    if (user && !isInitialized.current) {
      setAlertsEnabled(user.alertsEnabled ?? false);
      setPreferredCategory(user.preferredCategory ?? "");
      isInitialized.current = true;
    }
  }, [user]);

  const handleSavePreferences = () => {
    updateMe.mutate(
      { 
        data: {
          alertsEnabled,
          preferredCategory: preferredCategory || undefined
        }
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
          toast({
            title: "Preferences Saved",
            description: "Your job alert preferences have been updated.",
          });
        },
        onError: () => {
          toast({
            title: "Error",
            description: "Failed to save preferences. Please try again.",
            variant: "destructive"
          });
        }
      }
    );
  };

  if (userLoading) return <div className="p-12 text-center">Loading...</div>;
  if (!user) return null;

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8 text-[#0a2540]">Welcome, {user.name}</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-card border p-6 rounded-xl shadow-sm">
            <h2 className="text-xl font-semibold mb-4 text-[#0a2540]">Account Info</h2>
            <div className="space-y-2 text-sm">
              <p><span className="text-muted-foreground">Email:</span> {user.email}</p>
              <p><span className="text-muted-foreground">Role:</span> {user.role}</p>
            </div>
          </div>
          
          <div className="bg-card border p-6 rounded-xl shadow-sm border-orange-100">
            <div className="flex items-center gap-2 mb-6">
              <BellRing className="w-5 h-5 text-[#f97316]" />
              <h2 className="text-xl font-semibold text-[#0a2540]">Job Alert Preferences</h2>
            </div>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <Label htmlFor="email-alerts" className="font-medium cursor-pointer text-base">Email Job Alerts</Label>
                <Switch
                  id="email-alerts"
                  checked={alertsEnabled}
                  onCheckedChange={setAlertsEnabled}
                  className="data-[state=checked]:bg-[#f97316]"
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="category-select" className="text-sm font-medium">Preferred Job Category</Label>
                <select
                  id="category-select"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a2540] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={preferredCategory}
                  onChange={(e) => setPreferredCategory(e.target.value)}
                >
                  <option value="">All categories</option>
                  {JOB_CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="bg-orange-50/50 p-3 rounded-md border border-orange-100">
                <p className="text-xs text-[#0a2540]/80 leading-relaxed">
                  We send matching new job alerts to your registered email at 4 AM daily.
                </p>
              </div>

              <Button 
                className="w-full bg-[#f97316] hover:bg-[#ea580c] text-white transition-colors" 
                onClick={handleSavePreferences}
                disabled={updateMe.isPending}
              >
                {updateMe.isPending ? "Saving..." : "Save Preferences"}
              </Button>
            </div>
          </div>
        </div>
        
        <div className="lg:col-span-2">
          <div className="bg-card border p-6 rounded-xl shadow-sm">
            <h2 className="text-xl font-semibold mb-4 text-[#0a2540]">Saved Jobs</h2>
            {jobsLoading ? (
              <p>Loading jobs...</p>
            ) : savedJobs && savedJobs.length > 0 ? (
              <div className="space-y-4">
                {savedJobs.map((job) => (
                  <div key={job.id} className="border p-4 rounded-lg flex justify-between items-center group hover:border-orange-200 transition-colors">
                    <div>
                      <h3 className="font-bold text-[#0a2540] group-hover:text-[#f97316] transition-colors"><Link href={`/jobs/${job.id}`}>{job.title}</Link></h3>
                      <p className="text-sm text-muted-foreground">{job.organization}</p>
                    </div>
                    <Button asChild size="sm" variant="outline" className="border-[#0a2540]/20 hover:bg-[#0a2540] hover:text-white">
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
