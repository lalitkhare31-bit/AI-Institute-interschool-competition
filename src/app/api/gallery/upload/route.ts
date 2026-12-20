import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { supabaseService } from '@/lib/supabaseService';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const targetBucket = (formData.get('bucket') as string) || 'gallery';

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      return NextResponse.json(
        { error: 'Invalid file type. Only JPEG, PNG, WebP, and GIF images are allowed.' },
        { status: 400 }
      );
    }

    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File size exceeds 10MB limit.' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext = path.extname(file.name) || '.jpg';
    const cleanBaseName = path
      .basename(file.name, ext)
      .replace(/[^a-zA-Z0-9-_]/g, '_')
      .slice(0, 30);
    const fileName = `gallery_${Date.now()}_${cleanBaseName}${ext}`;

    // 1. Try uploading directly to Supabase Storage bucket
    let storageUrl: string | null = null;
    if (supabaseService.isReady()) {
      storageUrl = await supabaseService.uploadToBucket(
        targetBucket,
        fileName,
        buffer,
        file.type || 'image/jpeg'
      );
    }

    // 2. Also save local fallback copy if filesystem is writable
    const localUrl = `/uploads/gallery/${fileName}`;
    try {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'gallery');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      fs.writeFileSync(path.join(uploadDir, fileName), buffer);
    } catch (fsErr) {
      if (!storageUrl) {
        throw fsErr;
      }
    }

    return NextResponse.json({
      success: true,
      url: storageUrl || localUrl,
      storage: storageUrl ? 'supabase' : 'local',
      fileName,
    });
  } catch (error) {
    console.error('Gallery upload error:', error);
    return NextResponse.json(
      { error: 'Internal server error while saving uploaded image.' },
      { status: 500 }
    );
  }
}
