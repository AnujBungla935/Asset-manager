import { useGetAnalytics, useGetMe } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { useEffect } from "react";
import { Briefcase, Users, FileText, BellRing, CheckCircle, Clock } from "lucide-react";
import { Helmet } from "react-helmet-async";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/jobs", label: "Manage Jobs" },
  { href: "/admin/resumes", label: "Resumes" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/scrape", label: "Scraper" },
];

export default function AdminDashboard() {
  const { data: analytics, isLoading } = useGetAnalytics();
  const { data: user, isLoading: userLoading } = useGetMe();
  const [location, setLocation] = useLocation();

  useEffect(() => {
    if (!userLoading && (!user || user.role !== "admin")) {
      setLocation("/");
    }
  }, [user, userLoading, setLocation]);

  if (isLoading || userLoading) return <div className="p-12 text-center">Loading...</div>;

  const statCards = [
    { label: "Total Jobs", value: analytics?.totalJobs ?? 0, icon: Briefcase, color: "text-blue-600" },
    { label: "Active Jobs", value: analytics?.activeJobs ?? 0, icon: CheckCircle, color: "text-green-600" },
    { label: "Pending Approval", value: analytics?.pendingApprovals ?? 0, icon: Clock, color: "text-yellow-600" },
    { label: "Total Users", value: analytics?.totalUsers ?? 0, icon: Users, color: "text-purple-600" },
    { label: "Total Resumes", value: analytics?.totalResumes ?? 0, icon: FileText, color: "text-orange-600" },
    { label: "Newsletter Subscribers", value: analytics?.totalSubscribers ?? 0, icon: BellRing, color: "text-pink-600" },
  ];

  return (
    <div className="container mx-auto px-4 py-12">
      <Helmet>
        <title>Admin Dashboard — GovtJobs India</title>
      </Helmet>
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      <div className="flex flex-wrap gap-4 mb-8 border-b pb-4">
        {ADMIN_NAV.map(nav => (
          <Link
            key={nav.href}
            href={nav.href}
            className={location === nav.href ? "font-semibold text-primary" : "text-muted-foreground hover:text-primary transition-colors"}
          >
            {nav.label}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        {statCards.map(card => (
          <div key={card.label} className="bg-card border p-6 rounded-xl flex items-start gap-4">
            <div className={`p-3 rounded-lg bg-muted ${card.color}`}>
              <card.icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
              <p className="text-3xl font-bold mt-1">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      {analytics && analytics.recentActivity.length > 0 && (
        <div className="bg-card border rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
          <ul className="space-y-3">
            {analytics.recentActivity.map((item: { type: string; label: string; time: string }, i: number) => (
              <li key={i} className="flex items-start gap-3 text-sm">
                <span className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${item.type === "job" ? "bg-blue-500" : "bg-orange-500"}`} />
                <span className="flex-1 text-foreground">{item.label}</span>
                <span className="text-muted-foreground whitespace-nowrap">{new Date(item.time).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
