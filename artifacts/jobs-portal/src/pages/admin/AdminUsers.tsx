import { useState } from "react";
import { Link } from "wouter";
import { useListUsers, useUpdateUser, useDeleteUser, getListUsersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

export default function AdminUsers() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useListUsers({ page, limit: 10, search });
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();

  const handleToggleRole = (id: number, currentRole: string) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    updateUser.mutate({ id, data: { role: newRole as "admin" | "user" } }, {
      onSuccess: () => {
        toast({ title: "User role updated" });
        queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
      }
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this user?")) {
      deleteUser.mutate({ id }, {
        onSuccess: () => {
          toast({ title: "User deleted" });
          queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
        }
      });
    }
  };

  if (isLoading) return <div className="p-12 text-center">Loading...</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manage Users</h1>
        <div className="text-muted-foreground">
          Total Users: {data?.total || 0}
        </div>
      </div>

      <div className="flex gap-4 mb-8 border-b pb-4">
        <Link href="/admin" className="text-muted-foreground hover:text-primary">Overview</Link>
        <Link href="/admin/jobs" className="text-muted-foreground hover:text-primary">Manage Jobs</Link>
        <Link href="/admin/resumes" className="text-muted-foreground hover:text-primary">Resumes</Link>
        <Link href="/admin/categories" className="text-muted-foreground hover:text-primary">Categories</Link>
        <Link href="/admin/users" className="font-semibold text-primary">Users</Link>
        <Link href="/admin/scrape" className="text-muted-foreground hover:text-primary">Scraper</Link>
      </div>

      <div className="mb-6 flex">
        <Input 
          placeholder="Search by name or email..." 
          value={search} 
          onChange={(e) => { setSearch(e.target.value); setPage(1); }} 
          className="max-w-md"
        />
      </div>

      <div className="bg-card border rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.users.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.name || 'N/A'}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Badge variant={user.role === 'admin' ? 'default' : 'secondary'} className={user.role === 'admin' ? 'bg-primary' : ''}>
                    {user.role}
                  </Badge>
                </TableCell>
                <TableCell>{new Date(user.createdAt).toLocaleDateString()}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleToggleRole(user.id, user.role)} disabled={updateUser.isPending}>
                      {user.role === 'admin' ? 'Make User' : 'Make Admin'}
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(user.id)} disabled={deleteUser.isPending}>
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {data?.users.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  No users found.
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