import { useListCategories, useDeleteCategory, getListCategoriesQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminCategories() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: categories, isLoading } = useListCategories();
  const deleteCategory = useDeleteCategory();

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this category?")) {
      deleteCategory.mutate({ id }, {
        onSuccess: () => {
          toast({ title: "Category deleted" });
          queryClient.invalidateQueries({ queryKey: getListCategoriesQueryKey() });
        }
      });
    }
  };

  if (isLoading) return <div className="p-12 text-center">Loading...</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manage Categories</h1>
        <Button>Add New Category</Button>
      </div>

      <div className="flex flex-wrap gap-4 mb-8 border-b pb-4">
        <Link href="/admin" className="text-muted-foreground hover:text-primary">Overview</Link>
        <Link href="/admin/jobs" className="text-muted-foreground hover:text-primary">Manage Jobs</Link>
        <Link href="/admin/resumes" className="text-muted-foreground hover:text-primary">Resumes</Link>
        <Link href="/admin/categories" className="font-semibold text-primary">Categories</Link>
        <Link href="/admin/users" className="text-muted-foreground hover:text-primary">Users</Link>
        <Link href="/admin/scrape" className="text-muted-foreground hover:text-primary">Scraper</Link>
      </div>

      <div className="bg-card border rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Job Count</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories?.map((cat) => (
              <TableRow key={cat.id}>
                <TableCell className="font-medium">{cat.name}</TableCell>
                <TableCell>{cat.slug}</TableCell>
                <TableCell className="max-w-[200px] truncate">{cat.description}</TableCell>
                <TableCell>{cat.jobCount}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button size="sm" variant="outline">Edit</Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(cat.id)} disabled={deleteCategory.isPending}>
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
