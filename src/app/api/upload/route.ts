// POST /api/upload — image upload to Cloudinary.
// Accepts multipart form-data with a `file` field.
// Returns { url } on success, or a clear 400/500 error when Cloudinary is
// not configured (keys were NOT supplied — fill .env.local first).
// Two modes, both server-side only (secrets never reach the browser):
//  1. Unsigned upload preset (CLOUDINARY_UPLOAD_PRESET set) — simplest.
//  2. Signed upload (CLOUDINARY_API_KEY + CLOUDINARY_API_SECRET set).
import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'crypto';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const preset = process.env.CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName) {
    return NextResponse.json(
      { error: 'Cloudinary is not configured. Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME in .env.local (plus CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET, or CLOUDINARY_UPLOAD_PRESET).' },
      { status: 400 }
    );
  }
  let form: FormData;
  try { form = await req.formData(); } catch {
    return NextResponse.json({ error: 'Expected multipart form-data with a file field.' }, { status: 400 });
  }
  const file = form.get('file');
  if (!file || typeof file === 'string') {
    return NextResponse.json({ error: 'No file uploaded. Send form-data field "file".' }, { status: 400 });
  }

  const uploadForm = new FormData();
  uploadForm.append('file', file);
  uploadForm.append('folder', 'muqeet-ecom/products');

  if (preset) {
    uploadForm.append('upload_preset', preset);
  } else if (apiKey && apiSecret) {
    // Signed upload: signature = SHA1("folder=...&timestamp=..." + apiSecret)
    const timestamp = String(Math.floor(Date.now() / 1000));
    const params = `folder=muqeet-ecom/products&timestamp=${timestamp}`;
    const signature = createHash('sha1').update(params + apiSecret).digest('hex');
    uploadForm.append('api_key', apiKey);
    uploadForm.append('timestamp', timestamp);
    uploadForm.append('signature', signature);
  } else {
    return NextResponse.json(
      { error: 'Cloudinary upload needs either CLOUDINARY_UPLOAD_PRESET (unsigned) or CLOUDINARY_API_KEY + CLOUDINARY_API_SECRET (signed) in .env.local.' },
      { status: 400 }
    );
  }

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST', body: uploadForm,
  });
  const data = await res.json();
  if (!res.ok || !data.secure_url) {
    return NextResponse.json({ error: data?.error?.message || 'Cloudinary upload failed.' }, { status: 500 });
  }
  return NextResponse.json({ url: data.secure_url as string, public_id: data.public_id as string });
}
