import { NextResponse } from 'next/server';
import { dbService } from '@/lib/db';
import { supabaseService } from '@/lib/supabaseService';

export async function GET() {
  if (supabaseService.isReady()) {
    const sbSettings = await supabaseService.getSettings();
    if (sbSettings) {
      return NextResponse.json(sbSettings);
    }
  }
  const settings = dbService.getSettings();
  return NextResponse.json(settings);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    let updated = null;
    if (supabaseService.isReady()) {
      updated = await supabaseService.updateSettings(body, body.actorName || 'Admin');
    }
    const localUpdated = dbService.updateSettings(body, body.actorName || 'Admin');
    return NextResponse.json(updated || localUpdated);
  } catch {
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}
