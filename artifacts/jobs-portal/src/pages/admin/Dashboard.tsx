import { useGetAnalytics } from "@workspace/api-client-react";
import { Link } from "wouter";

export default function AdminDashboard() {
  const { data: analytics, isLoading } = useGetAnalytics();

  if (isLoading) return <div className="p-12 text-center">Loading...</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
      
      <div className="flex gap-4 mb-8 border-b pb-4">
        <Link href="/admin" className="font-semibold text-primary">Overview</Link>
        <Link href="/admin/jobs" className="text-muted-foreground hover:text-primary">Manage Jobs</Link>
      </div>

      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-card border p-6 rounded-xl">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">Total Jobs</h3>
            <p className="text-3xl font-bold">{analytics.totalJobs}</p>
          </div>
          <div className="bg-card border p-6 rounded-xl">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">Active Jobs</h3>
            <p className="text-3xl font-bold">{analytics.activeJobs}</p>
          </div>
          <div className="bg-card border p-6 rounded-xl">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">Total Users</h3>
            <p className="text-3xl font-bold">{analytics.totalUsers}</p>
          </div>
        </div>
      )}
    </div>
  );
}
