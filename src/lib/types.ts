export interface KnowledgeNode {
  id: string
  node_type: 'CONSTRAINT' | 'ANTI_PATTERN' | 'DECISION' | 'CLIENT_FACT'
  title: string
  content: string
  practice_area: string
  tags: string[]
  client_id?: string
  matter_id?: string
}

export interface LegalTemplate {
  id: string
  template_id: string
  jurisdiction: string
  practice_area: string
  document_type: string
  court_type: string
  display_name: string
  system_prompt: string
  auto_research_query: string
  quality_checks: any
}

export interface CourtFormat {
  court_code: string
  court_name: string
  header_template: string
  party_format: string
  closing_format: string
}

export interface ClassifyResult {
  practice_area: 'criminal' | 'corporate' | 'overlap'
  document_type: string
  court_type: string
  template_id: string
}

export interface GenerateRequest {
  query: string
  matter_id?: string
  client_id?: string
}