"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { useCategories } from "@/hooks/useCategories";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { SkeletonTable } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { ApiError } from "@/types";
import { Tags } from "lucide-react";

const schema = z.object({
  category_name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function CategoriesPage() {
  const { categories, loading, error, createCategory, updateCategory, deleteCategory } = useCategories();
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const openCreate = () => {
    setEditId(null);
    reset({ category_name: "", description: "" });
    setModalOpen(true);
  };

  const openEdit = (cat: { category_id: string; category_name: string; description: string }) => {
    setEditId(cat.category_id);
    reset({ category_name: cat.category_name, description: cat.description });
    setModalOpen(true);
  };

  const onSubmit = async (data: FormData) => {
    try {
      if (editId) {
        await updateCategory(editId, data);
        toast.success("Category updated");
      } else {
        await createCategory(data);
        toast.success("Category created");
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Save failed");
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteCategory(deleteId);
      toast.success("Category deleted");
      setDeleteId(null);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Categories</h1>
          <p className="text-sm text-muted-foreground">Organize books by category</p>
        </div>
        <Button onClick={openCreate}><Plus className="size-4" /> Add Category</Button>
      </div>

      <Card>
        {loading ? <div className="p-4"><SkeletonTable rows={3} /></div> : error ? (
          <div className="p-6 text-destructive">{error}</div>
        ) : categories.length === 0 ? (
          <EmptyState icon={Tags} title="No categories" description="Create your first category" action={{ label: "Add Category", onClick: openCreate }} />
        ) : (
          <div className="divide-y divide-border">
            {categories.map((cat) => (
              <div key={cat.category_id} className="flex items-center justify-between p-4">
                <div>
                  <p className="font-medium">{cat.category_name}</p>
                  <p className="text-sm text-muted-foreground">{cat.description || "No description"}</p>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(cat)}><Pencil className="size-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => setDeleteId(cat.category_id)}><Trash2 className="size-4 text-destructive" /></Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={modalOpen} onOpenChange={setModalOpen} title={editId ? "Edit Category" : "Add Category"}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input {...register("category_name")} />
            {errors.category_name && <p className="text-sm text-destructive">{errors.category_name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea {...register("description")} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={isSubmitting}>Save</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteId} onOpenChange={() => setDeleteId(null)} title="Delete Category" description="Books using this category may be affected.">
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button variant="destructive" onClick={confirmDelete}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
}
