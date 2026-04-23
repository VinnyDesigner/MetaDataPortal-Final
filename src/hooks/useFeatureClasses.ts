import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import type { FeatureClassRow } from "@/hooks/useThemes";

export const useAllFeatureClasses = () =>
  useQuery({
    queryKey: ["feature_classes", "all"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("feature_classes")
        .select("*")
        .order("feature_dataset")
        .order("feature_class_name");
      if (error) throw error;
      return data as FeatureClassRow[];
    },
  });

export const useAddFeatureClass = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (entry: Omit<FeatureClassRow, "id" | "created_at" | "updated_at">) => {
      const { data, error } = await supabase.from("feature_classes").insert(entry as any).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["feature_classes"] });
      qc.invalidateQueries({ queryKey: ["themes"] });
      toast({ title: "Service Added", description: `"${data.feature_class_name}" has been created.` });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
};

export const useUpdateFeatureClass = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<FeatureClassRow> & { id: string }) => {
      const { data, error } = await supabase
        .from("feature_classes")
        .update(updates as any)
        .eq("id", id)
        .select()
        .maybeSingle();
      if (error) throw error;
      if (!data) throw new Error("Update failed — you may need to sign in.");
      return data;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["feature_classes"] });
      qc.invalidateQueries({ queryKey: ["themes"] });
      qc.invalidateQueries({ queryKey: ["feature_class"] });
      toast({ title: "Service Updated", description: `"${data.feature_class_name}" has been updated.` });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
};

export const useDeleteFeatureClass = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("feature_classes").delete().eq("id", id);
      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["feature_classes"] });
      qc.invalidateQueries({ queryKey: ["themes"] });
      toast({ title: "Service Deleted", description: "The service has been removed.", variant: "destructive" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
};
