import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabaseClient';
import {
  ADMIN_SESSION_COOKIE,
  signAdminSessionToken,
  verifyAdminSessionToken,
} from '@/lib/adminSession';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const token = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const session = await verifyAdminSessionToken(token);
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({
    authenticated: true,
    user: {
      email: session.email,
      full_name: session.name,
      role: session.role,
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    let verified = false;
    let adminName = 'AI Institute Satana Administrator';

    // 1. Verify credentials with Supabase Auth & profiles table
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (supabaseUrl && supabaseAnonKey) {
      const authClient = createClient(supabaseUrl, supabaseAnonKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      });
      const { data: authData, error: authErr } = await authClient.auth.signInWithPassword({
        email,
        password,
      });

      if (!authErr && authData.user) {
        let isAdminRole = authData.user.user_metadata?.role === 'admin';
        if (isSupabaseAdminConfigured && supabaseAdmin) {
          const { data: profile } = await supabaseAdmin
            .from('profiles')
            .select('role, full_name')
            .eq('id', authData.user.id)
            .maybeSingle();

          if (profile) {
            isAdminRole = profile.role === 'admin';
            adminName = profile.full_name || adminName;
          }
        }
        if (isAdminRole) {
          verified = true;
        }
      }
    }

    // 2. Fallback check only if Supabase Auth is unreachable
    if (!verified && !supabaseUrl && email === 'techrevolutee@gmail.com' && password === 'tech@123') {
      verified = true;
    }

    if (!verified) {
      return NextResponse.json(
        { error: 'Invalid admin email or password' },
        { status: 401 }
      );
    }

    const token = await signAdminSessionToken({
      email,
      name: adminName,
      role: 'admin',
    });

    const response = NextResponse.json({
      success: true,
      user: {
        email,
        full_name: adminName,
        role: 'admin',
      },
    });

    response.cookies.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: process.env.NODE_ENV === 'production' && req.nextUrl.protocol === 'https:',
    });

    return response;
  } catch {
    return NextResponse.json({ error: 'Authentication error' }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(ADMIN_SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return response;
}
