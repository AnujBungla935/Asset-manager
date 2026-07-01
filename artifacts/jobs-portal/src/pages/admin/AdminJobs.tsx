import { useListJobs, useDeleteJob, useApproveJob, useGetMe, getListJobsQueryKey } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminJobs() {
  const [page, setPage] = useState(1);
  const { data: user, isLoading: userLoading } = useGetMe();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!userLoading && (!user || user.role !== "admin")) {
      setLocation("/");
    }
  }, [user, userLoading, setLocation]);

  const { data, isLoading } = useListJobs({ page, limit: 10 });
  const deleteJob = useDeleteJob();
  const approveJob = useApproveJob();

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
        toast({ title: "Job approved" });
        queryClient.invalidateQueries({ queryKey: getListJobsQueryKey() });
      }
    });
  };

  if (isLoading || userLoading) return <div className="p-12 text-center">Loading...</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manage Jobs</h1>
        <Button>Add New Job</Button>
      </div>

      <div className="flex gap-4 mb-8 border-b pb-4">
        <Link href="/admin" className="text-muted-foreground hover:text-primary">Overview</Link>
        <Link href="/admin/jobs" className="font-semibold text-primary">Manage Jobs</Link>
        <Link href="/admin/resumes" className="text-muted-foreground hover:text-primary">Resumes</Link>
        <Link href="/admin/categories" className="text-muted-foreground hover:text-primary">Categories</Link>
        <Link href="/admin/scrape" className="text-muted-foreground hover:text-primary">Scraper</Link>
      </div>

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
                <TableCell className="font-medium">{job.title}</TableCell>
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
