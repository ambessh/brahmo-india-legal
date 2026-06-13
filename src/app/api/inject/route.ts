import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { KnowledgeNode } from '@/lib/types'

const TOKEN_BUDGET = 3000
const PRIORITY_ORDER = ['CONSTRAINT', 'ANTI_PATTERN', 'DECISION', 'CLIENT_FACT']

function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4)
}

function getTagsFromQuery(query: string): string[] {
  const q = query.toLowerCase()
  const tags: string[] = []

  if (q.includes('bail')) tags.push('bail')
  if (q.includes('quash')) tags.push('quashing')
  if (q.includes('nda')) tags.push('nda')
  if (q.includes('nclt') || q.includes('241')) tags.push('nclt')
  if (q.includes('rajesh')) tags.push('client_rajesh')
  if (q.includes('ravi')) tags.push('client_ravi')
  if (q.includes('318') || q.includes('cheating')) tags.push('section_318')
  if (q.includes('cooperation') || q.includes('notice')) tags.push('cooperation')

  return tags
}

export async function POST(req: NextRequest) {
  const { query, practice_area, client_id } = await req.json()

  const queryTags = getTagsFromQuery(query)

  // Fetch nodes by practice area
  let dbQuery = supabase
    .from('knowledge_nodes')
    .select('*')

  if (practice_area === 'overlap') {
    // fetch both
  } else {
    dbQuery = dbQuery.eq('practice_area', practice_area)
  }

  const { data: allNodes, error } = await dbQuery

  if (error || !allNodes) {
    return NextResponse.json({ error: 'Failed to fetch nodes' }, { status: 500 })
  }

  // Score nodes by tag relevance
  const scoredNodes = allNodes.map((node: KnowledgeNode) => {
    const nodeTags = node.tags as string[]
    const matchCount = queryTags.filter(t => nodeTags.includes(t)).length
    const priorityScore = (PRIORITY_ORDER.length - PRIORITY_ORDER.indexOf(node.node_type)) * 10
    return { ...node, score: matchCount * 5 + priorityScore }
  })

  // Sort by score
  scoredNodes.sort((a: any, b: any) => b.score - a.score)

  // Enforce token budget
  let usedTokens = 0
  const selectedNodes: KnowledgeNode[] = []

  for (const node of scoredNodes) {
    const nodeText = `[${node.node_type}] ${node.title}: ${node.content}`
    const tokens = estimateTokens(nodeText)
    if (usedTokens + tokens <= TOKEN_BUDGET) {
      selectedNodes.push(node)
      usedTokens += tokens
    }
  }

  // Format injection text
  const injectionText = selectedNodes
    .map((n: KnowledgeNode) => `[${n.node_type}] ${n.title}: ${n.content}`)
    .join('\n\n')

  return NextResponse.json({
    nodes: selectedNodes,
    injectionText,
    tokenCount: usedTokens,
    totalNodes: selectedNodes.length
  })
}