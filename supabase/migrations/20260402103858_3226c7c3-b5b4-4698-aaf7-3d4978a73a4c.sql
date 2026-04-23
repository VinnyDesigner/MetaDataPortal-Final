
-- 1. Metadata Sections
CREATE TABLE public.metadata_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  icon text DEFAULT 'FileText',
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.metadata_sections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view metadata_sections" ON public.metadata_sections FOR SELECT TO public USING (true);
CREATE POLICY "Anyone can insert metadata_sections" ON public.metadata_sections FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Anyone can update metadata_sections" ON public.metadata_sections FOR UPDATE TO public USING (true) WITH CHECK (true);
CREATE POLICY "Anyone can delete metadata_sections" ON public.metadata_sections FOR DELETE TO public USING (true);

-- 2. Metadata Fields
CREATE TABLE public.metadata_fields (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id uuid NOT NULL REFERENCES public.metadata_sections(id) ON DELETE CASCADE,
  label text NOT NULL,
  field_key text NOT NULL,
  field_type text NOT NULL DEFAULT 'Text',
  placeholder text DEFAULT '',
  required boolean NOT NULL DEFAULT false,
  default_value text DEFAULT '',
  copyable boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.metadata_fields ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view metadata_fields" ON public.metadata_fields FOR SELECT TO public USING (true);
CREATE POLICY "Anyone can insert metadata_fields" ON public.metadata_fields FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Anyone can update metadata_fields" ON public.metadata_fields FOR UPDATE TO public USING (true) WITH CHECK (true);
CREATE POLICY "Anyone can delete metadata_fields" ON public.metadata_fields FOR DELETE TO public USING (true);

-- 3. Metadata Values (per feature class)
CREATE TABLE public.metadata_values (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  feature_class_id uuid NOT NULL REFERENCES public.feature_classes(id) ON DELETE CASCADE,
  field_id uuid NOT NULL REFERENCES public.metadata_fields(id) ON DELETE CASCADE,
  value text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (feature_class_id, field_id)
);

ALTER TABLE public.metadata_values ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view metadata_values" ON public.metadata_values FOR SELECT TO public USING (true);
CREATE POLICY "Anyone can insert metadata_values" ON public.metadata_values FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Anyone can update metadata_values" ON public.metadata_values FOR UPDATE TO public USING (true) WITH CHECK (true);
CREATE POLICY "Anyone can delete metadata_values" ON public.metadata_values FOR DELETE TO public USING (true);
