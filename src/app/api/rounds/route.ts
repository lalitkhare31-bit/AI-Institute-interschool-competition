import { NextResponse } from 'next/server';
import { dbService } from '@/lib/db';
import { supabaseService } from '@/lib/supabaseService';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const num = searchParams.get('num');

  if (supabaseService.isReady()) {
    if (num) {
      const sbRound = await supabaseService.getRound(parseInt(num, 10));
      if (sbRound) return NextResponse.json(sbRound);
    } else {
      const sbRounds = await supabaseService.getRounds();
      if (sbRounds && sbRounds.length > 0) return NextResponse.json(sbRounds);
    }
  }

  if (num) {
    const round = dbService.getRound(parseInt(num, 10));
    return NextResponse.json(round || { error: 'Round not found' }, { status: round ? 200 : 404 });
  }

  const rounds = dbService.getRounds();
  return NextResponse.json(rounds);
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    if (!body.id) {
      return NextResponse.json({ error: 'Round ID is required' }, { status: 400 });
    }

    let sbUpdated = null;
    if (supabaseService.isReady()) {
      sbUpdated = await supabaseService.updateRound(body.id, body, body.actorName || 'Admin');
    }
    const localUpdated = dbService.updateRound(body.id, body, body.actorName || 'Admin');
    return NextResponse.json(sbUpdated || localUpdated);
  } catch {
    return NextResponse.json({ error: 'Failed to update round' }, { status: 500 });
  }
}
