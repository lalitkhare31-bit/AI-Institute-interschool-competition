import { NextResponse } from 'next/server';
import { dbService } from '@/lib/db';
import { supabaseService } from '@/lib/supabaseService';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const forAdmin = searchParams.get('admin') === 'true';

  if (supabaseService.isReady()) {
    const sbList = await supabaseService.getAnnouncements(!forAdmin);
    if (sbList && sbList.length > 0) {
      return NextResponse.json(sbList);
    }
  }

  const list = dbService.getAnnouncements(!forAdmin);
  return NextResponse.json(list);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body.title || !body.content) {
      return NextResponse.json({ error: 'Announcement title and content are required' }, { status: 400 });
    }

    const annPayload = {
      title: body.title,
      title_mr: body.title_mr || '',
      title_hi: body.title_hi || '',
      content: body.content,
      content_mr: body.content_mr || '',
      content_hi: body.content_hi || '',
      priority: body.priority || 'normal',
      related_round_id: body.related_round_id || undefined,
      publication_status: body.publication_status || 'published',
      published_at: new Date().toISOString(),
    };

    let sbAnn = null;
    if (supabaseService.isReady()) {
      sbAnn = await supabaseService.createAnnouncement(annPayload, body.actorName || 'Admin');
    }

    const localAnn = dbService.createAnnouncement(annPayload, body.actorName || 'Admin');
    return NextResponse.json(sbAnn || localAnn, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create announcement' }, { status: 500 });
  }
}
