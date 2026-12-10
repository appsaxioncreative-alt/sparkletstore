/**
 * Browser-side upload to Cloudinary using an UNSIGNED upload preset
 * (the site is a static export, so there is no server to sign requests).
 *
 * Required env vars (.env.local):
 *   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
 *   NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET   (must be set to "Unsigned" in Cloudinary)
 */
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export async function uploadImage(file: File): Promise<string> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !preset) {
    throw new Error('Image upload is not configured yet.');
  }
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file.');
  }
  if (file.size > MAX_BYTES) {
    throw new Error('Image must be smaller than 5 MB.');
  }

  const body = new FormData();
  body.append('file', file);
  body.append('upload_preset', preset);
  body.append('folder', 'sparklet/profiles');

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body,
  });
  if (!res.ok) throw new Error('Image upload failed. Please try again.');

  const data = await res.json();
  // Serve a small, face-cropped, auto-optimised version.
  return (data.secure_url as string).replace(
    '/upload/',
    '/upload/c_fill,g_face,w_300,h_300,q_auto,f_auto/',
  );
}
