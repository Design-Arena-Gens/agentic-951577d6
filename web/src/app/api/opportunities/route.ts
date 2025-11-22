import { NextResponse } from 'next/server';
import { fetchOpportunities } from '@/lib/opportunity-sources';
import type { OpportunitiesResponse } from '@/lib/opportunity-types';

export const revalidate = 0;

export async function GET() {
  const sourceResults = await fetchOpportunities();

  const opportunities = sourceResults.flatMap((result) => result.items);

  const payload: OpportunitiesResponse = {
    updatedAt: new Date().toISOString(),
    opportunities,
    sources: sourceResults,
  };

  return NextResponse.json(payload, {
    headers: {
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}
