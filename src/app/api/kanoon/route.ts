import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  const { query } = await req.json()

  // Check cache first
  const { data: cached } = await supabase
    .from('ik_case_cache')
    .select('*')
    .eq('search_query', query)
    .single()

  if (cached) {
    return NextResponse.json({ results: cached.results, fromCache: true })
  }

  // Call Indian Kanoon API
  try {
    const response = await fetch('https://api.indiankanoon.org/search/', {
      method: 'POST',
      headers: {
        'Authorization': `Token ${process.env.INDIAN_KANOON_API_KEY}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: `formInput=${encodeURIComponent(query)}&pagenum=0`
    })

    const data = await response.json()
    const top5 = data.docs?.slice(0, 5) || []

    // Save to cache
    await supabase.from('ik_case_cache').insert({
      search_query: query,
      results: top5
    })

    return NextResponse.json({ results: top5, fromCache: false })

  } catch (error) {
    // Return empty if IK fails — don't break the app
    return NextResponse.json({ results: [], fromCache: false })
  }
}