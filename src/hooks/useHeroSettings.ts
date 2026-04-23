import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface HeroSettings {
  id: string;
  background_image_url: string | null;
  overlay_opacity: number;
  main_title: string;
  subtitle_line1: string;
  subtitle_line2: string;
  description: string;
  main_title_ar: string | null;
  subtitle_line1_ar: string | null;
  subtitle_line2_ar: string | null;
  description_ar: string | null;
}

export const useHeroSettings = () => {
  return useQuery({
    queryKey: ["hero_settings"],
    queryFn: async (): Promise<HeroSettings | null> => {
      const { data, error } = await supabase
        .from("hero_settings")
        .select("*")
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data as HeroSettings | null;
    },
  });
};

export const useUpdateHeroSettings = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<HeroSettings> & { id: string }) => {
      const { id, ...rest } = payload;
      const { error } = await supabase
        .from("hero_settings")
        .update(rest)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["hero_settings"] });
    },
  });
};
