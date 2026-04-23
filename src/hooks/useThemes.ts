import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

export interface ThemeRow {
  id: string;
  name: string;
  name_ar?: string | null;
  description: string | null;
  description_ar?: string | null;
  image_url: string | null;
  feature_dataset_count: number;
  feature_class_count: number;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface FeatureClassRow {
  id: string;
  theme_id: string;
  feature_dataset: string;
  feature_dataset_ar?: string | null;
  feature_class_name: string;
  feature_class_name_ar?: string | null;
  description: string | null;
  description_ar?: string | null;
  geometry_type: string | null;
  created_at: string;
  updated_at: string;
  metadata_language: string | null;
  metadata_language_ar?: string | null;
  character_set: string | null;
  character_set_ar?: string | null;
  hierarchy_level: string | null;
  hierarchy_level_ar?: string | null;
  metadata_standard: string | null;
  metadata_standard_ar?: string | null;
  metadata_standard_version: string | null;
  resource_status: string | null;
  resource_status_ar?: string | null;
  creation_date: string | null;
  publication_date: string | null;
  maintenance_frequency: string | null;
  maintenance_frequency_ar?: string | null;
  abstract: string | null;
  abstract_ar?: string | null;
  purpose: string | null;
  purpose_ar?: string | null;
  topic_categories: string | null;
  topic_categories_ar?: string | null;
  contact_organization: string | null;
  contact_organization_ar?: string | null;
  contact_role: string | null;
  contact_role_ar?: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  contact_address: string | null;
  contact_address_ar?: string | null;
  extent_description: string | null;
  extent_description_ar?: string | null;
  west_bound: string | null;
  east_bound: string | null;
  south_bound: string | null;
  north_bound: string | null;
  temporal_start: string | null;
  crs_authority: string | null;
  crs_code: string | null;
  crs_description: string | null;
  crs_description_ar?: string | null;
  representation_type: string | null;
  representation_type_ar?: string | null;
  topology_level: string | null;
  topology_level_ar?: string | null;
  distribution_format: string | null;
  distribution_format_ar?: string | null;
  format_version: string | null;
  transfer_protocol: string | null;
  distributor: string | null;
  distributor_ar?: string | null;
  access_constraints: string | null;
  access_constraints_ar?: string | null;
  use_constraints: string | null;
  use_constraints_ar?: string | null;
  classification: string | null;
  classification_ar?: string | null;
  other_constraints: string | null;
  other_constraints_ar?: string | null;
  completeness: string | null;
  positional_accuracy: string | null;
  lineage_statement: string | null;
  lineage_statement_ar?: string | null;
  update_frequency: string | null;
  update_frequency_ar?: string | null;
  processing_environment: string | null;
  processing_environment_ar?: string | null;
  service_type: string | null;
  service_type_ar?: string | null;
  tags?: string | null;
  tags_ar?: string | null;
}

export const useActiveThemes = () =>
  useQuery({
    queryKey: ["themes", "active"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("themes")
        .select("*")
        .eq("status", "Active")
        .order("name");
      if (error) throw error;
      return data as ThemeRow[];
    },
  });

export const useThemeById = (id: string | undefined) =>
  useQuery({
    queryKey: ["themes", id],
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase
        .from("themes")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data as ThemeRow;
    },
    enabled: !!id,
  });

export const useFeatureClassById = (id: string | undefined) =>
  useQuery({
    queryKey: ["feature_class", id],
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase
        .from("feature_classes")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data as FeatureClassRow;
    },
    enabled: !!id,
  });

export const useAllThemes = () =>
  useQuery({
    queryKey: ["themes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("themes")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as ThemeRow[];
    },
  });

export const useAddTheme = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (entry: Omit<ThemeRow, "id" | "created_at" | "updated_at">) => {
      const { data, error } = await supabase.from("themes").insert(entry).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["themes"] });
      toast({ title: "Theme Added", description: `"${data.name}" has been added.` });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
};

export const useUpdateTheme = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<ThemeRow> & { id: string }) => {
      const { data, error } = await supabase.from("themes").update(updates).eq("id", id).select().maybeSingle();
      if (error) throw error;
      if (!data) throw new Error("Update failed — no rows returned. You may need to sign in.");
      return data;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["themes"] });
      toast({ title: "Theme Updated", description: `"${data.name}" has been updated.` });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
};

export const useDeleteTheme = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("themes").delete().eq("id", id);
      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["themes"] });
      toast({ title: "Theme Deleted", description: "The catalogue card has been removed.", variant: "destructive" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
};

export const useFeatureClassesByTheme = (themeId: string | undefined) =>
  useQuery({
    queryKey: ["feature_classes", themeId],
    queryFn: async () => {
      if (!themeId) return [];
      const { data, error } = await supabase
        .from("feature_classes")
        .select("*")
        .eq("theme_id", themeId)
        .order("feature_dataset")
        .order("feature_class_name");
      if (error) throw error;
      return data as FeatureClassRow[];
    },
    enabled: !!themeId,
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
      toast({ title: "Feature Class Added", description: `"${data.feature_class_name}" has been created.` });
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
      toast({ title: "Feature Class Deleted", description: "The feature class has been removed.", variant: "destructive" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
};
