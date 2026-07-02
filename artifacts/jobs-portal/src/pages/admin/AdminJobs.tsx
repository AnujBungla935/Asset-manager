import { useListJobs, useDeleteJob, useApproveJob, useCreateJob, useGetMe, getListJobsQueryKey } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, X } from "lucide-react";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/jobs", label: "Manage Jobs" },
  { href: "/admin/resumes", label: "Resumes" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/scrape", label: "Scraper" },
];

const CATEGORIES = [
  "Government Jobs", "PSU Jobs", "Banking Jobs", "Railway Jobs",
  "Defence Jobs", "SSC", "UPSC", "State Government Jobs",
];

const EMPTY_FORM = {
  title: "", organization: "", department: "", location: "",
  qualification: "", category: "Government Jobs", lastDate: "",
  totalVacancies: "", description: "", applicationLink: "",
  officialWebsite: "", notificationPdf: "", salaryText: "",
  approved: true,
};

export default function AdminJobs() {
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const { data: user, isLoading: userLoading } = useGetMe();
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!userLoading && (!user || user.role !== "admin")) {
      setLocation("/");
    }
  }, [user, userLoading, setLocation]);

  // Admin uses Bearer token — pass approved=all so unapproved jobs appear
  const { data, isLoading } = useListJobs({ page, limit: 10, status: "all" } as Parameters<typeof useListJobs>[0]);
  const deleteJob = useDeleteJob();
  const approveJob = useApproveJob();
  const createJob = useCreateJob();

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this job?")) {
      deleteJob.mutate({ id }, {
        onSuccess: () => {
          toast({ title: "Job deleted" });
          queryClient.invalidateQueries({ queryKey: getListJobsQueryKey() });
        }
      });
    }
  };

  const handleApprove = (id: number) => {
    approveJob.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Job approved and published" });
        queryClient.invalidateQueries({ queryKey: getListJobsQueryKey() });
      }
    });
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.organization || !form.location || !form.lastDate || !form.category) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }
    createJob.mutate({
      data: {
        title: form.title,
        organization: form.organization,
        department: form.department || undefined,
        location: form.location,
        qualification: form.qualification || undefined,
        category: form.category,
        lastDate: form.lastDate,
        totalVacancies: form.totalVacancies ? parseInt(form.totalVacancies) : undefined,
        description: form.description || undefined,
        applicationLink: form.applicationLink || undefined,
        officialWebsite: form.officialWebsite || undefined,
        notificationPdf: form.notificationPdf || undefined,
        salaryText: form.salaryText || undefined,
        approved: form.approved,
        featured: false,
      }
    }, {
      onSuccess: () => {
        toast({ title: "Job created successfully" });
        setShowForm(false);
        setForm(EMPTY_FORM);
        queryClient.invalidateQueries({ queryKey: getListJobsQueryKey() });
      },
      onError: () => toast({ title: "Failed to create job", variant: "destructive" })
    });
  };

  const field = (key: keyof typeof EMPTY_FORM) => ({
    value: String(form[key]),
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [key]: e.target.value }))
  });

  if (isLoading || userLoading) return <div className="p-12 text-center">Loading...</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manage Jobs</h1>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="mr-2 h-4 w-4" /> Add New Job
        </Button>
      </div>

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

      {/* Add Job Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-8 px-4 pb-8 overflow-y-auto">
          <div className="bg-background rounded-xl border shadow-xl w-full max-w-2xl relative">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold">Add New Job</h2>
              <Button variant="ghost" size="icon" onClick={() => { setShowForm(false); setForm(EMPTY_FORM); }}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Job Title *</Label>
                  <Input required {...field("title")} placeholder="e.g. Junior Engineer" />
                </div>
                <div className="space-y-2">
                  <Label>Organization *</Label>
                  <Input required {...field("organization")} placeholder="e.g. UPSC" />
                </div>
                <div className="space-y-2">
                  <Label>Department</Label>
                  <Input {...field("department")} placeholder="e.g. Ministry of Railways" />
                </div>
                <div className="space-y-2">
                  <Label>Location *</Label>
                  <Input required {...field("location")} placeholder="e.g. New Delhi" />
                </div>
                <div className="space-y-2">
                  <Label>Category *</Label>
                  <select
                    required
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    {...field("category")}
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Last Date *</Label>
                  <Input type="date" required {...field("lastDate")} />
                </div>
                <div className="space-y-2">
                  <Label>Total Vacancies</Label>
                  <Input type="number" min="1" {...field("totalVacancies")} placeholder="e.g. 150" />
                </div>
                <div className="space-y-2">
                  <Label>Qualification</Label>
                  <Input {...field("qualification")} placeholder="e.g. B.Tech / Graduation" />
                </div>
                <div className="space-y-2">
                  <Label>Salary</Label>
                  <Input {...field("salaryText")} placeholder="e.g. ₹35,000 – ₹1,12,000" />
                </div>
                <div className="space-y-2">
                  <Label>Application Link</Label>
                  <Input type="url" {...field("applicationLink")} placeholder="https://..." />
                </div>
                <div className="space-y-2">
                  <Label>Official Website</Label>
                  <Input type="url" {...field("officialWebsite")} placeholder="https://..." />
                </div>
                <div className="space-y-2">
                  <Label>Notification PDF URL</Label>
                  <Input type="url" {...field("notificationPdf")} placeholder="https://.../notification.pdf" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea rows={4} {...field("description")} placeholder="Full job description..." />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="approved"
                  checked={form.approved}
                  onChange={(e) => setForm(f => ({ ...f, approved: e.target.checked }))}
                  className="h-4 w-4"
                />
                <Label htmlFor="approved" className="cursor-pointer font-normal">Publish immediately (approved)</Label>
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={createJob.isPending} className="flex-1">
                  {createJob.isPending ? "Creating..." : "Create Job"}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setForm(EMPTY_FORM); }}>
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-card border rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Organization</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Approval</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.jobs.map((job) => (
              <TableRow key={job.id}>
                <TableCell className="font-medium max-w-[200px] truncate">{job.title}</TableCell>
                <TableCell>{job.organization}</TableCell>
                <TableCell>
                  <Badge variant={job.status === "active" ? "default" : "secondary"}>
                    {job.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  {job.approved ? (
                    <Badge variant="outline" className="text-green-600 border-green-600">Approved</Badge>
                  ) : (
                    <Badge variant="outline" className="text-yellow-600 border-yellow-600">Pending</Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    {!job.approved && (
                      <Button size="sm" variant="outline" onClick={() => handleApprove(job.id)} disabled={approveJob.isPending}>
                        Approve
                      </Button>
                    )}
                    <Button size="sm" variant="outline" asChild>
                      <Link href={`/jobs/${job.id}`}>View</Link>
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(job.id)} disabled={deleteJob.isPending}>
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {data?.jobs.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No jobs found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {data && data.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          <Button variant="outline" disabled={page === 1} onClick={() => setPage(p => Math.max(1, p - 1))}>Previous</Button>
          <div className="flex items-center px-4">Page {page} of {data.totalPages}</div>
          <Button variant="outline" disabled={page === data.totalPages} onClick={() => setPage(p => Math.min(data.totalPages, p + 1))}>Next</Button>
        </div>
      )}
    </div>
  );
}
