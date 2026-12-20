import { NextResponse } from 'next/server';
import { dbService } from '@/lib/db';
import { supabaseService } from '@/lib/supabaseService';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const roundStr = searchParams.get('round');
  const forAdmin = searchParams.get('admin') === 'true';
  const roundNum = roundStr ? parseInt(roundStr, 10) : undefined;

  if (supabaseService.isReady()) {
    const sbResults = await supabaseService.getResults(roundNum, forAdmin);
    if (sbResults && sbResults.length > 0) {
      return NextResponse.json(sbResults);
    }
  }

  if (forAdmin) {
    return NextResponse.json(dbService.getAllResultsForAdmin());
  }

  const results = dbService.getResults(roundNum);
  return NextResponse.json(results);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (body.action === 'publish' && body.result_id) {
      let sbUpdated = null;
      if (supabaseService.isReady()) {
        sbUpdated = await supabaseService.publishResult(body.result_id, body.actorName || 'Admin');
      }
      const localUpdated = dbService.publishResult(body.result_id, body.actorName || 'Admin');
      return NextResponse.json(sbUpdated || localUpdated);
    }

    if (body.action === 'save' && body.result) {
      if (supabaseService.isReady()) {
        const sbSaved = await supabaseService.saveResult(body.result, body.actorName || 'Admin');
        if (sbSaved) return NextResponse.json(sbSaved, { status: 201 });
      }
      const localSaved = dbService.saveResult(body.result, body.actorName || 'Admin');
      return NextResponse.json(localSaved, { status: 201 });
    }

    return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Failed to process results action' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    if (!body.id) {
      return NextResponse.json({ error: 'Result ID is required' }, { status: 400 });
    }
    if (supabaseService.isReady()) {
      const sbSaved = await supabaseService.saveResult(body, body.actorName || 'Admin');
      if (sbSaved) return NextResponse.json(sbSaved);
    }
    const localSaved = dbService.saveResult(body, body.actorName || 'Admin');
    return NextResponse.json(localSaved);
  } catch {
    return NextResponse.json({ error: 'Failed to update result' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const body = await req.json().catch(() => ({}));
    const id = searchParams.get('id') || body.id;
    if (!id) {
      return NextResponse.json({ error: 'Result ID is required' }, { status: 400 });
    }

    let sbDeleted = false;
    if (supabaseService.isReady()) {
      sbDeleted = await supabaseService.deleteResult(id, body.actorName || 'Admin');
    }
    const localDeleted = dbService.deleteResult(id);

    if (!sbDeleted && !localDeleted) {
      return NextResponse.json({ error: 'Result not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, deletedId: id });
  } catch {
    return NextResponse.json({ error: 'Failed to delete result' }, { status: 500 });
  }
}
