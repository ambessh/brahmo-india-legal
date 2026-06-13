import { NextRequest, NextResponse } from 'next/server'

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'

async function callGroq(systemPrompt: string, userQuery: string): Promise<string> {
  const response = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.LLM_API_KEY}`
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 1500,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userQuery }
      ]
    })
  })
  const data = await response.json()
  console.log('Groq:', JSON.stringify(data).substring(0, 200))
  return data.choices?.[0]?.message?.content || 'Generation failed'
}

export async function POST(req: NextRequest) {
  const { query, injectionText, courtFormat, ikCases } = await req.json()

  const level1Prompt = `You are a generic AI assistant. Answer the following legal query.`

  const level2Prompt = `You are a legal AI for Indian courts. 
Use this court format:
${courtFormat?.header_template || ''}
${courtFormat?.party_format || ''}

Always use BNS sections (not IPC). Always use BNSS sections (not CrPC).
Produce a properly structured legal document.`

  const ikText = ikCases?.length > 0
    ? `\n\nRELEVANT PRECEDENTS FROM INDIAN KANOON:\n${ikCases.map((c: any) => `- ${c.title} (${c.publishdate}): ${c.headline}`).join('\n')}`
    : ''

  const level3Prompt = `You are a legal AI for Indian courts with access to this firm's accumulated knowledge.

COURT FORMAT:
${courtFormat?.header_template || ''}
${courtFormat?.party_format || ''}

FIRM KNOWLEDGE — apply these strictly:
${injectionText}
${ikText}

Always use BNS sections (not IPC). Always use BNSS sections (not CrPC).
Produce a document that reflects the firm's strategy, not generic arguments.`

  const [level1, level2, level3] = await Promise.all([
    callGroq(level1Prompt, query),
    callGroq(level2Prompt, query),
    callGroq(level3Prompt, query)
  ])

  return NextResponse.json({ level1, level2, level3 })
}