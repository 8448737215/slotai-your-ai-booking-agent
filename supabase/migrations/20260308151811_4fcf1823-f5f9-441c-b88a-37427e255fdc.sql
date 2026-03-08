
-- Create public storage bucket for character avatar images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('characters', 'characters', true, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

-- Allow anyone to read from the characters bucket
CREATE POLICY "Public read access for characters"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'characters');
