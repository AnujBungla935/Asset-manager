import { useListResumes, useDeleteResume, getListResumesQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Download } from "lucide-react";
import type { ImportMetaEnv } from 'vite';

export default function AdminResumes() {
  const [page, setPage] = useState(1);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useListResumes({ page, limit: 10 });
  const deleteResume = useDeleteResume();

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this resume?")) {
      deleteResume.mutate({ id }, {
        onSuccess: () => {
          toast({ title: "Resume deleted" });
          queryClient.invalidateQueries({ queryKey: getListResumesQueryKey() });
        }
      });
    }
  };

  const handleExport = () => {
    toast({ title: "Exporting CSV...", description: "Please wait while we generate the file." });
    const token = localStorage.getItem('token');
    const link = document.createElement('a');
    link.href = '/api/resumes/export';
    fetch(`${import.meta.env.VITE_API_URL}/api/resumes/export`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => r.blob())
      .then(blob => {
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.download = `resumes-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        toast({ title: "Export complete" });
      })
      .catch(() => {
        toast({ title: "Export failed", variant: "destructive" });
      });
  };

  if (isLoading) return <div className="p-12 text-center">Loading...</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manage Resumes</h1>
        <Button onClick={handleExport} variant="outline">
          <Download className="mr-2 h-4 w-4" /> Export CSV
        </Button>
      </div>

      <div className="flex flex-wrap gap-4 mb-8 border-b pb-4">
        <Link href="/admin" className="text-muted-foreground hover:text-primary">Overview</Link>
        <Link href="/admin/jobs" className="text-muted-foreground hover:text-primary">Manage Jobs</Link>
        <Link href="/admin/resumes" className="font-semibold text-primary">Resumes</Link>
        <Link href="/admin/categories" className="text-muted-foreground hover:text-primary">Categories</Link>
        <Link href="/admin/users" className="text-muted-foreground hover:text-primary">Users</Link>
        <Link href="/admin/scrape" className="text-muted-foreground hover:text-primary">Scraper</Link>
      </div>

      <div className="bg-card border rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Qualification</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.resumes.map((resume) => (
              <TableRow key={resume.id}>
                <TableCell className="font-medium">{resume.name}</TableCell>
                <TableCell>{resume.email}</TableCell>
                <TableCell>{resume.qualification}</TableCell>
                <TableCell>{new Date(resume.submittedAt).toLocaleDateString()}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    {resume.resumeFileUrl && (
                      <Button size="sm" variant="outline" asChild>
                        <a href={resume.resumeFileUrl} target="_blank" rel="noreferrer">View File</a>
                      </Button>
                    )}
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(resume.id)} disabled={deleteResume.isPending}>
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {data?.resumes.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  No resumes found.
                </TableCell>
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
