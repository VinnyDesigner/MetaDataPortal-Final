-- Hero settings table (single row)
CREATE TABLE public.hero_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  background_image_url text DEFAULT '',
  overlay_opacity numeric NOT NULL DEFAULT 0.4,
  main_title text NOT NULL DEFAULT 'BSDI',
  subtitle_line1 text NOT NULL DEFAULT 'Geospatial',
  subtitle_line2 text NOT NULL DEFAULT 'Metadata Platform',
  description text NOT NULL DEFAULT 'Centralized access to standardized geospatial data and metadata',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.hero_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view hero_settings"
  ON public.hero_settings FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert hero_settings"
  ON public.hero_settings FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update hero_settings"
  ON public.hero_settings FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Authenticated users can delete hero_settings"
  ON public.hero_settings FOR DELETE TO authenticated USING (true);

CREATE TRIGGER trg_hero_settings_updated_at
  BEFORE UPDATE ON public.hero_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed one default row
INSERT INTO public.hero_settings (id) VALUES (gen_random_uuid());

-- Storage bucket for hero images
INSERT INTO storage.buckets (id, name, public)
VALUES ('hero-images', 'hero-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Hero images publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'hero-images');

CREATE POLICY "Anyone can upload hero images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'hero-images');

CREATE POLICY "Anyone can update hero images"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'hero-images');

CREATE POLICY "Anyone can delete hero images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'hero-images');
