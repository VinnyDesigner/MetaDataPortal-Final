
CREATE TYPE public.catalogue_type AS ENUM ('Service', 'Feature Class', 'Feature Dataset', 'Table');
CREATE TYPE public.catalogue_status AS ENUM ('Active', 'Inactive');

CREATE TABLE public.catalogues (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_ar TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  description_ar TEXT DEFAULT '',
  type catalogue_type NOT NULL DEFAULT 'Service',
  status catalogue_status NOT NULL DEFAULT 'Active',
  image_url TEXT DEFAULT '',
  catalogue_url TEXT DEFAULT '',
  is_secured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.catalogues ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view catalogues"
  ON public.catalogues FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert catalogues"
  ON public.catalogues FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update catalogues"
  ON public.catalogues FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can delete catalogues"
  ON public.catalogues FOR DELETE
  TO authenticated
  USING (true);

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_catalogues_updated_at
  BEFORE UPDATE ON public.catalogues
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
