import type { NextRequest } from 'next/server';
import { supabaseAdmin } from '../../../lib/supabase/server';
import { getServerUser, getUserRole } from '../../../lib/auth';
import { listProfessors } from '../../../lib/services/professorService';

// Server-side random professor picker for the「教授推荐」modal.
// Excludes ALL professors that already have a professor_spotlight article
// (any status), so random / 换一个 never re-surfaces a written professor.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabaseAdmin as any;

const POOL_SIZE = 200;

export async function GET(req: NextRequest) {
  try {
    // Auth — mirror generate-professor's getServerUser gate, plus an explicit
    // super_admin role check (this endpoint only serves the admin blog CMS).
    const user = await getServerUser();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const role = await getUserRole(user.id);
    if (role !== 'super_admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    // Session-level exclude list ("换一个" already shown this popup).
    const excludeParam = req.nextUrl.searchParams.get('exclude') || '';
    const excluded = new Set<string>(
      excludeParam.split(',').map(s => s.trim()).filter(Boolean)
    );

    // a. Every professor_id that already has a professor_spotlight article.
    //    No limit, no pagination, no status filter — draft/scheduled/published all count.
    const { data: existingRows, error: existingErr } = await db
      .from('blog_posts')
      .select('professor_id')
      .eq('category', 'professor_spotlight')
      .not('professor_id', 'is', null);
    if (existingErr) throw new Error(existingErr.message);

    // b. Merge into the exclusion set.
    for (const row of (existingRows || [])) {
      if (row.professor_id) excluded.add(row.professor_id as string);
    }

    // c. Top 200 by opportunity_score. Reuse listProfessors so the returned
    //    professor object matches /api/professors exactly (same fromRow mapping).
    const { data: topProfs } = await listProfessors({
      sortBy: 'opportunity_score',
      limit: POOL_SIZE,
    });

    // d. Drop written/seen professors and ones without an opportunity score.
    const pool = topProfs.filter(
      p => p.opportunityScore != null && !excluded.has(p.id)
    );

    // e. Pool exhausted.
    if (pool.length === 0) {
      return Response.json({ professor: null, reason: 'POOL_EXHAUSTED', remaining: 0 });
    }

    const professor = pool[Math.floor(Math.random() * pool.length)];
    return Response.json({ professor, remaining: pool.length });
  } catch (e) {
    console.error('[blog/random-professor]', (e as Error).message);
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
