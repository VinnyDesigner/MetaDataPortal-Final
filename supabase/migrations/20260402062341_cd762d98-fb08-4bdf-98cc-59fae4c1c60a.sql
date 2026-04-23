
INSERT INTO storage.buckets (id, name, public)
VALUES ('catalogue-images', 'catalogue-images', true);

CREATE POLICY "Anyone can view catalogue images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'catalogue-images');

CREATE POLICY "Authenticated users can upload catalogue images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'catalogue-images');

CREATE POLICY "Authenticated users can update catalogue images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'catalogue-images');

CREATE POLICY "Authenticated users can delete catalogue images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'catalogue-images');
