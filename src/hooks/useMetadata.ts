import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/* ---------- Types ---------- */
export interface MetadataSection {
  id: string;
  title: string;
  icon: string;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface MetadataField {
  id: string;
  section_id: string;
  label: string;
  field_key: string;
  field_type: string;
  placeholder: string;
  required: boolean;
  default_value: string;
  copyable: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface MetadataValue {
  id: string;
  feature_class_id: string;
  field_id: string;
  value: string;
  created_at: string;
  updated_at: string;
}

/* ---------- Sections ---------- */
export const useMetadataSections = () =>
  useQuery({
    queryKey: ["metadata_sections"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("metadata_sections")
        .select("*")
        .order("display_order");
      if (error) throw error;
      return data as MetadataSection[];
    },
  });

export const useAddMetadataSection = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (section: Omit<MetadataSection, "id" | "created_at" | "updated_at">) => {
      const { data, error } = await supabase
        .from("metadata_sections")
        .insert(section as any)
        .select()
        .single();
      if (error) throw error;
      return data as MetadataSection;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["metadata_sections"] }),
  });
};

export const useUpdateMetadataSection = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<MetadataSection> & { id: string }) => {
      const { data, error } = await supabase
        .from("metadata_sections")
        .update(updates as any)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data as MetadataSection;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["metadata_sections"] }),
  });
};

export const useDeleteMetadataSection = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("metadata_sections")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["metadata_sections"] });
      qc.invalidateQueries({ queryKey: ["metadata_fields"] });
    },
  });
};

/* ---------- Fields ---------- */
export const useMetadataFields = () =>
  useQuery({
    queryKey: ["metadata_fields"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("metadata_fields")
        .select("*")
        .order("display_order");
      if (error) throw error;
      return data as MetadataField[];
    },
  });

export const useAddMetadataField = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (field: Omit<MetadataField, "id" | "created_at" | "updated_at">) => {
      const { data, error } = await supabase
        .from("metadata_fields")
        .insert(field as any)
        .select()
        .single();
      if (error) throw error;
      return data as MetadataField;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["metadata_fields"] }),
  });
};

export const useUpdateMetadataField = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<MetadataField> & { id: string }) => {
      const { data, error } = await supabase
        .from("metadata_fields")
        .update(updates as any)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data as MetadataField;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["metadata_fields"] }),
  });
};

export const useDeleteMetadataField = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("metadata_fields")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["metadata_fields"] }),
  });
};

/* ---------- Values ---------- */
export const useMetadataValues = (featureClassId?: string) =>
  useQuery({
    queryKey: ["metadata_values", featureClassId],
    enabled: !!featureClassId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("metadata_values")
        .select("*")
        .eq("feature_class_id", featureClassId!);
      if (error) throw error;
      return data as MetadataValue[];
    },
  });

export const useUpsertMetadataValues = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (values: { feature_class_id: string; field_id: string; value: string }[]) => {
      const { error } = await supabase
        .from("metadata_values")
        .upsert(values as any, { onConflict: "feature_class_id,field_id" });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["metadata_values"] }),
  });
};
