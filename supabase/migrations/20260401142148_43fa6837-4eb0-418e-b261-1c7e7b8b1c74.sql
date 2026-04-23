
-- Create themes table
CREATE TABLE public.themes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  image_url text DEFAULT '',
  feature_dataset_count integer DEFAULT 0,
  feature_class_count integer DEFAULT 0,
  status text NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create feature_classes table
CREATE TABLE public.feature_classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  theme_id uuid NOT NULL REFERENCES public.themes(id) ON DELETE CASCADE,
  feature_dataset text NOT NULL,
  feature_class_name text NOT NULL,
  description text,
  geometry_type text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.themes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feature_classes ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Anyone can view themes" ON public.themes FOR SELECT TO public USING (true);
CREATE POLICY "Anyone can view feature_classes" ON public.feature_classes FOR SELECT TO public USING (true);

-- Auth write access
CREATE POLICY "Auth users can insert themes" ON public.themes FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth users can update themes" ON public.themes FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth users can delete themes" ON public.themes FOR DELETE TO authenticated USING (true);

CREATE POLICY "Auth users can insert feature_classes" ON public.feature_classes FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth users can update feature_classes" ON public.feature_classes FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth users can delete feature_classes" ON public.feature_classes FOR DELETE TO authenticated USING (true);

-- Triggers for updated_at
CREATE TRIGGER update_themes_updated_at BEFORE UPDATE ON public.themes FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_feature_classes_updated_at BEFORE UPDATE ON public.feature_classes FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
