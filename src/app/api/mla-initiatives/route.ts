import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { supabaseService } from '@/lib/supabaseService';

const DATA_FILE = path.join(process.cwd(), 'data', 'mla-initiatives.json');

function readData() {
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  const content = raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw;
  return JSON.parse(content);
}

function writeData(data: unknown) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not mirror mla-initiatives.json:', err);
  }
}

function generateId(prefix: string) {
  return `${prefix}_${Date.now()}`;
}

// GET all data
export async function GET() {
  try {
    const localData = readData();
    if (supabaseService.isReady()) {
      const sbRes = await supabaseService.getMlaInitiatives();
      if (!sbRes.tableMissing && sbRes.data) {
        return NextResponse.json({
          vikasKame: sbRes.data.vikasKame.length ? sbRes.data.vikasKame : localData.vikasKame || [],
          chaluKame: sbRes.data.chaluKame.length ? sbRes.data.chaluKame : localData.chaluKame || [],
          yojana: sbRes.data.yojana.length ? sbRes.data.yojana : localData.yojana || [],
          newProjects: sbRes.data.newProjects.length ? sbRes.data.newProjects : localData.newProjects || [],
        });
      }
    }
    return NextResponse.json(localData);
  } catch {
    return NextResponse.json({ error: 'Failed to read data' }, { status: 500 });
  }
}

// POST — add new item
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { section, item } = body;
    if (!section || !item) {
      return NextResponse.json({ error: 'section and item required' }, { status: 400 });
    }
    const prefix =
      section === 'vikasKame'
        ? 'vk'
        : section === 'chaluKame'
        ? 'ck'
        : section === 'yojana'
        ? 'yj'
        : 'np';
    const newItem = { ...item, id: generateId(prefix) };

    if (supabaseService.isReady()) {
      await supabaseService.upsertMlaInitiative(section, newItem);
    }

    const data = readData();
    if (!Array.isArray(data[section])) data[section] = [];
    data[section].push(newItem);
    writeData(data);
    return NextResponse.json({ success: true, item: newItem });
  } catch {
    return NextResponse.json({ error: 'Failed to add item' }, { status: 500 });
  }
}

// PUT — update existing item
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { section, id, item } = body;
    if (!section || !id || !item) {
      return NextResponse.json({ error: 'section, id and item required' }, { status: 400 });
    }

    const updatedItem = { ...item, id };
    if (supabaseService.isReady()) {
      await supabaseService.upsertMlaInitiative(section, updatedItem);
    }

    const data = readData();
    const idx = data[section].findIndex((x: { id: string }) => x.id === id);
    if (idx !== -1) {
      data[section][idx] = updatedItem;
      writeData(data);
    }
    return NextResponse.json({ success: true, item: updatedItem });
  } catch {
    return NextResponse.json({ error: 'Failed to update item' }, { status: 500 });
  }
}

// DELETE — remove item
export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { section, id } = body;
    if (!section || !id) {
      return NextResponse.json({ error: 'section and id required' }, { status: 400 });
    }

    let sbDeleted = false;
    if (supabaseService.isReady()) {
      const res = await supabaseService.deleteMlaInitiative(id);
      sbDeleted = res.success;
    }

    const data = readData();
    const before = data[section].length;
    data[section] = data[section].filter((x: { id: string }) => x.id !== id);
    if (data[section].length === before && !sbDeleted) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }
    writeData(data);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete item' }, { status: 500 });
  }
}
