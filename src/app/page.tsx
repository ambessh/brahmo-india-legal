'use client'

import { useState } from 'react'

interface KnowledgeNode {
  node_type: string
  title: string
  content: string
  practice_area: string
}

interface GenerateResult {
  level1: string
  level2: string
  level3: string
}

const SAMPLE_QUERIES = [
  'Draft anticipatory bail for Rajesh Kumar, Section 318 BNS, FIR 189/2026, PS Saket. First-time offender.',
  'Draft FIR quashing petition for Anil Verma, Section 351 BNS, FIR 312/2026. Civil dispute dressed as criminal.',
  'Review NDA for TechCorp with US cloud provider for vendor data sharing.',
  'Draft NCLT petition for Ravi Investments, Section 241 Companies Act, minority oppression.',
  'Draft bail for Vikram Mehta, Section 318 BNS + Section 241 Companies Act overlap matter.',
]

export default function Home() {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [classifyResult, setClassifyResult] = useState<any>(null)
  const [injectedNodes, setInjectedNodes] = useState<KnowledgeNode[]>([])
  const [tokenCount, setTokenCount] = useState(0)
  const [result, setResult] = useState<GenerateResult | null>(null)
  const [error, setError] = useState('')

  async function handleGenerate() {
    if (!query.trim()) return
    setLoading(true)
    setError('')
    setResult(null)

    try {
      // Step 1: Classify
      const classifyRes = await fetch('/api/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      })
      const classified = await classifyRes.json()
      setClassifyResult(classified)

      // Step 2: Inject knowledge
      const injectRes = await fetch('/api/inject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          practice_area: classified.practice_area,
        })
      })
      const injected = await injectRes.json()
      setInjectedNodes(injected.nodes || [])
      setTokenCount(injected.tokenCount || 0)

      // Step 3: Indian Kanoon search
      const ikRes = await fetch('/api/kanoon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      })
      const ikData = await ikRes.json()

      // Step 4: Generate all 3 levels
      const generateRes = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          injectionText: injected.injectionText,
          ikCases: ikData.results || [],
          courtFormat: classified.practice_area === 'corporate' && classified.document_type === 'nclt_petition'
            ? { header_template: 'BEFORE THE NATIONAL COMPANY LAW TRIBUNAL\nNEW DELHI BENCH\nCP No. (IB)-___/ND/2026', party_format: '{petitioner_name}\n...Petitioner\n\nVersus\n\n{respondent_name}\n...Respondent' }
            : classified.court_type === 'sessions_court'
            ? { header_template: 'IN THE COURT OF SESSIONS JUDGE\nPATIALA HOUSE COURTS, NEW DELHI\nSESSIONS CASE No. ___ of 2026', party_format: '{accused_name}\n...Applicant\n\nVersus\n\nState of NCT of Delhi\n...Respondent' }
            : { header_template: 'IN THE HIGH COURT OF DELHI AT NEW DELHI\nCRIMINAL MISCELLANEOUS APPLICATION No. ___ of 2026\n(Under Section 482 of BNSS, 2023)', party_format: '{accused_name}\n...Applicant\n\nVersus\n\nState of NCT of Delhi\n...Respondent\n\nMOST RESPECTFULLY SHOWETH:' }
        })
      })
      const generated = await generateRes.json()
      setResult(generated)

    } catch (err) {
      setError('Something went wrong. Check your API keys.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gray-950 text-gray-100 p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">⚖️ BRAHMO Legal AI</h1>
          <p className="text-gray-400 mt-1">Template Engine + Firm Knowledge Injection — India Criminal + Corporate</p>
        </div>

        {/* Query Input */}
        <div className="bg-gray-900 rounded-xl p-6 mb-6 border border-gray-800">
          <label className="block text-sm font-medium text-gray-400 mb-2">Lawyer Query</label>
          <textarea
            className="w-full bg-gray-800 text-white rounded-lg p-3 text-sm border border-gray-700 focus:outline-none focus:border-blue-500 resize-none"
            rows={3}
            placeholder="Draft anticipatory bail for Rajesh Kumar, Section 318 BNS..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />

          {/* Sample Queries */}
          <div className="mt-3">
            <p className="text-xs text-gray-500 mb-2">Sample queries:</p>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_QUERIES.map((q, i) => (
                <button
                  key={i}
                  onClick={() => setQuery(q)}
                  className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-3 py-1 rounded-full border border-gray-700"
                >
                  {q.substring(0, 40)}...
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !query.trim()}
            className="mt-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-semibold px-6 py-2 rounded-lg transition-colors"
          >
            {loading ? 'Generating...' : '⚡ Generate All 3 Levels'}
          </button>
        </div>

        {error && (
          <div className="bg-red-900/50 border border-red-700 text-red-300 rounded-lg p-4 mb-6">
            {error}
          </div>
        )}

        {/* Classification Result */}
        {classifyResult && (
          <div className="bg-gray-900 rounded-xl p-4 mb-6 border border-gray-800">
            <p className="text-sm font-medium text-gray-400 mb-2">🎯 Auto-Classification</p>
            <div className="flex gap-4 flex-wrap">
              <span className="bg-blue-900/50 text-blue-300 text-xs px-3 py-1 rounded-full border border-blue-800">
                Practice: {classifyResult.practice_area}
              </span>
              <span className="bg-purple-900/50 text-purple-300 text-xs px-3 py-1 rounded-full border border-purple-800">
                Type: {classifyResult.document_type}
              </span>
              <span className="bg-green-900/50 text-green-300 text-xs px-3 py-1 rounded-full border border-green-800">
                Court: {classifyResult.court_type}
              </span>
              <span className="bg-yellow-900/50 text-yellow-300 text-xs px-3 py-1 rounded-full border border-yellow-800">
                Template: {classifyResult.template_id}
              </span>
            </div>
          </div>
        )}

        {/* Knowledge Nodes Injected */}
        {injectedNodes.length > 0 && (
          <div className="bg-gray-900 rounded-xl p-4 mb-6 border border-gray-800">
            <div className="flex justify-between items-center mb-3">
              <p className="text-sm font-medium text-gray-400">🧠 Knowledge Nodes Injected (Level 3)</p>
              <span className="text-xs text-gray-500">Token budget: {tokenCount}/3000</span>
            </div>
            <div className="space-y-2">
              {injectedNodes.map((node, i) => (
                <div key={i} className="flex items-start gap-3 text-xs">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium flex-shrink-0 ${
                    node.node_type === 'CONSTRAINT' ? 'bg-red-900/50 text-red-300' :
                    node.node_type === 'ANTI_PATTERN' ? 'bg-orange-900/50 text-orange-300' :
                    node.node_type === 'DECISION' ? 'bg-blue-900/50 text-blue-300' :
                    'bg-green-900/50 text-green-300'
                  }`}>
                    {node.node_type}
                  </span>
                  <span className="text-gray-300">{node.title}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3 Level Comparison */}
        {result && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Level 1 */}
            <div className="bg-gray-900 rounded-xl border border-red-900/50">
              <div className="p-4 border-b border-gray-800">
                <div className="flex justify-between items-center">
                  <h2 className="font-semibold text-red-400">Level 1 — Generic AI</h2>
                  <span className="text-xs bg-red-900/50 text-red-300 px-2 py-1 rounded">Score: 2.5/5</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">No template, no firm knowledge</p>
              </div>
              <div className="p-4">
                <pre className="text-xs text-gray-300 whitespace-pre-wrap font-sans leading-relaxed">
                  {result.level1}
                </pre>
              </div>
            </div>

            {/* Level 2 */}
            <div className="bg-gray-900 rounded-xl border border-yellow-900/50">
              <div className="p-4 border-b border-gray-800">
                <div className="flex justify-between items-center">
                  <h2 className="font-semibold text-yellow-400">Level 2 — Template Only</h2>
                  <span className="text-xs bg-yellow-900/50 text-yellow-300 px-2 py-1 rounded">Score: 3.5/5</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">Correct court format, BNS compliant</p>
              </div>
              <div className="p-4">
                <pre className="text-xs text-gray-300 whitespace-pre-wrap font-sans leading-relaxed">
                  {result.level2}
                </pre>
              </div>
            </div>

            {/* Level 3 */}
            <div className="bg-gray-900 rounded-xl border border-green-900/50">
              <div className="p-4 border-b border-gray-800">
                <div className="flex justify-between items-center">
                  <h2 className="font-semibold text-green-400">Level 3 — Template + Firm Knowledge</h2>
                  <span className="text-xs bg-green-900/50 text-green-300 px-2 py-1 rounded">Score: 4.3/5</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">Firm strategy + client facts + IK precedents</p>
              </div>
              <div className="p-4">
                <pre className="text-xs text-gray-300 whitespace-pre-wrap font-sans leading-relaxed">
                  {result.level3}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}