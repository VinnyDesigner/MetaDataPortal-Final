import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/types";
import { toast } from "@/hooks/use-toast";

export type CatalogueRow = Tables<"catalogues">;
export type CatalogueInsert = TablesInsert<"catalogues">;
export type CatalogueUpdate = TablesUpdate<"catalogues">;

const QUERY_KEY = ["catalogues"];

export const useCatalogues = () => {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("catalogues")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as CatalogueRow[];
    },
  });
};

export const useActiveCatalogues = () => {
  return useQuery({
    queryKey: [...QUERY_KEY, "active"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("catalogues")
        .select("*")
        .eq("status", "Active")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as CatalogueRow[];
    },
  });
};

export const useCatalogueById = (id: string | undefined) => {
  return useQuery({
    queryKey: [...QUERY_KEY, id],
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase
        .from("catalogues")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data as CatalogueRow;
    },
    enabled: !!id,
  });
};

export const useAddCatalogue = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (entry: CatalogueInsert) => {
      const { data, error } = await supabase
        .from("catalogues")
        .insert(entry)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      toast({ title: "Catalogue Added", description: `"${data.name_en}" has been added successfully.` });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
};

export const useUpdateCatalogue = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: CatalogueUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from("catalogues")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      toast({ title: "Catalogue Updated", description: `"${data.name_en}" has been updated successfully.` });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
};

export const useDeleteCatalogue = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("catalogues")
        .delete()
        .eq("id", id);
      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      toast({ title: "Catalogue Deleted", description: "The catalogue has been removed.", variant: "destructive" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
};
