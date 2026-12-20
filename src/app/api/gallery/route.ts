import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { GalleryItem } from '@/types';
import { supabaseService, isUuid } from '@/lib/supabaseService';

const DATA_FILE = path.join(process.cwd(), 'data', 'gallery.json');

function readGalleryData(): GalleryItem[] {
  try {
    if (!fs.existsSync(DATA_FILE)) return [];
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const content = raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw;
    return JSON.parse(content);
  } catch {
    return [];
  }
}

function writeGalleryData(data: GalleryItem[]): void {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not mirror gallery.json:', err);
  }
}

// GET all gallery items
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') || undefined;

    if (supabaseService.isReady()) {
      const sbRes = await supabaseService.getGallery(category);
      if (!sbRes.tableMissing && sbRes.items.length > 0) {
        return NextResponse.json(sbRes.items);
      }
    }

    let items = readGalleryData();
    if (category && category !== 'all') {
      items = items.filter((item) => item.category.toLowerCase() === category.toLowerCase());
    }

    items.sort((a, b) => {
      const dateA = a.date || a.created_at || '';
      const dateB = b.date || b.created_at || '';
      return dateB.localeCompare(dateA);
    });

    return NextResponse.json(items);
  } catch {
    return NextResponse.json({ error: 'Failed to retrieve gallery items' }, { status: 500 });
  }
}

// POST new gallery item
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body.title || !body.image_url) {
      return NextResponse.json({ error: 'Image URL and Title are required' }, { status: 400 });
    }

    const basePayload = {
      title: body.title.trim(),
      title_mr: body.title_mr?.trim() || body.title.trim(),
      title_hi: body.title_hi?.trim() || body.title.trim(),
      category: body.category || 'events',
      image_url: body.image_url.trim(),
      description: body.description?.trim() || '',
      description_mr: body.description_mr?.trim() || '',
      description_hi: body.description_hi?.trim() || '',
      date: body.date || new Date().toISOString().split('T')[0],
    };

    let sbItem: GalleryItem | null = null;
    if (supabaseService.isReady()) {
      const res = await supabaseService.createGalleryItem(basePayload);
      sbItem = res.item;
    }

    const items = readGalleryData();
    const newItem: GalleryItem = sbItem || {
      id: `gal-${Date.now()}`,
      ...basePayload,
      created_at: new Date().toISOString(),
    };

    items.unshift(newItem);
    writeGalleryData(items);

    return NextResponse.json({ success: true, item: newItem }, { status: 201 });
  } catch (error) {
    console.error('Error creating gallery item:', error);
    return NextResponse.json({ error: 'Failed to create gallery item' }, { status: 500 });
  }
}

// PUT edit gallery item
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ error: 'Item ID is required' }, { status: 400 });
    }

    let sbUpdated: GalleryItem | null = null;
    if (supabaseService.isReady() && isUuid(id)) {
      const res = await supabaseService.updateGalleryItem(id, updates);
      sbUpdated = res.item;
    }

    const items = readGalleryData();
    const index = items.findIndex((item) => item.id === id);
    if (index !== -1) {
      items[index] = { ...items[index], ...updates, id };
      writeGalleryData(items);
    }

    const resultItem = sbUpdated || (index !== -1 ? items[index] : null);
    if (!resultItem) {
      return NextResponse.json({ error: 'Gallery item not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, item: resultItem });
  } catch (error) {
    console.error('Error updating gallery item:', error);
    return NextResponse.json({ error: 'Failed to update gallery item' }, { status: 500 });
  }
}

// DELETE gallery item
export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ error: 'Item ID is required' }, { status: 400 });
    }

    let sbDeleted = false;
    if (supabaseService.isReady() && isUuid(id)) {
      const res = await supabaseService.deleteGalleryItem(id);
      sbDeleted = res.success;
    }

    const items = readGalleryData();
    const target = items.find((item) => item.id === id);

    if (target?.image_url?.startsWith('/uploads/gallery/')) {
      try {
        const filePath = path.join(process.cwd(), 'public', target.image_url);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      } catch {
        // ignore local file unlink warning
      }
    }

    if (!target && !sbDeleted) {
      return NextResponse.json({ error: 'Gallery item not found' }, { status: 404 });
    }

    if (target) {
      writeGalleryData(items.filter((item) => item.id !== id));
    }

    return NextResponse.json({ success: true, deletedId: id });
  } catch (error) {
    console.error('Error deleting gallery item:', error);
    return NextResponse.json({ error: 'Failed to delete gallery item' }, { status: 500 });
  }
}
