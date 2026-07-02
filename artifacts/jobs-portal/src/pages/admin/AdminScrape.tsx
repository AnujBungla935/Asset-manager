import { useTriggerScrape } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { RefreshCw } from "lucide-react";
import { useState } from "react";

export default function AdminScrape() {
  const triggerScrape = useTriggerScrape();
  const { toast } = useToast();
  const [result, setResult] = useState<{message: string, jobsAdded: number} | null>(null);

  const handleScrape = () => {
    triggerScrape.mutate(undefined, {
      onSuccess: (data) => {
        toast({ title: "Scrape successful" });
        setResult(data);
      },
      onError: () => {
        toast({ title: "Scrape failed", variant: "destructive" });
      }
    });
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">Data Scraper</h1>

      <div className="flex flex-wrap gap-4 mb-8 border-b pb-4">
        <Link href="/admin" className="text-muted-foreground hover:text-primary">Overview</Link>
        <Link href="/admin/jobs" className="text-muted-foreground hover:text-primary">Manage Jobs</Link>
        <Link href="/admin/resumes" className="text-muted-foreground hover:text-primary">Resumes</Link>
        <Link href="/admin/categories" className="text-muted-foreground hover:text-primary">Categories</Link>
        <Link href="/admin/users" className="text-muted-foreground hover:text-primary">Users</Link>
        <Link href="/admin/scrape" className="font-semibold text-primary">Scraper</Link>
      </div>

      <div className="bg-card border p-8 rounded-xl">
        <h2 className="text-xl font-semibold mb-4">Manual Sync</h2>
        <p className="text-muted-foreground mb-6">
          Trigger a manual sync to fetch the latest job notifications from official government sources. This process may take a minute or two to complete.
        </p>

        <Button 
          size="lg" 
          onClick={handleScrape} 
          disabled={triggerScrape.isPending}
          className="mb-8"
        >
          {triggerScrape.isPending ? (
            <>
              <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
              Syncing...
            </>
          ) : (
            <>
              <RefreshCw className="mr-2 h-5 w-5" />
              Trigger Scrape Now
            </>
          )}
        </Button>

        {result && (
          <div className="p-4 bg-green-50 text-green-900 border border-green-200 rounded-lg">
            <h3 className="font-bold mb-1">Success!</h3>
            <p>{result.message}</p>
            <p className="mt-2 font-medium">New Jobs Added: {result.jobsAdded}</p>
          </div>
        )}
      </div>
    </div>
  );
}
