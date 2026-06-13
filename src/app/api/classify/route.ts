import { NextRequest, NextResponse } from 'next/server'
import { ClassifyResult } from '@/lib/types'

export async function POST(req: NextRequest) {
  const { query } = await req.json()

  const q = query.toLowerCase()

  // Keyword based classification
  let practice_area: 'criminal' | 'corporate' | 'overlap' = 'criminal'
  let document_type = 'anticipatory_bail'
  let court_type = 'high_court'
  let template_id = 'IN_CRIMINAL_BAIL_ANTICIPATORY_HC'

  const isCriminal = q.includes('bail') || q.includes('fir') || q.includes('quash') || 
                     q.includes('arrest') || q.includes('bns') || q.includes('bnss') ||
                     q.includes('criminal') || q.includes('section 318') || q.includes('section 351')

  const isCorporate = q.includes('nda') || q.includes('nclt') || q.includes('company') || 
                      q.includes('shareholder') || q.includes('corporate') || q.includes('contract') ||
                      q.includes('section 241') || q.includes('oppression')

  if (isCriminal && isCorporate) {
    practice_area = 'overlap'
    template_id = 'IN_OVERLAP_CRIMINAL_CORPORATE'
  } else if (isCorporate) {
    practice_area = 'corporate'
    if (q.includes('nda')) {
      document_type = 'nda_review'
      court_type = 'na'
      template_id = 'IN_CORPORATE_NDA_REVIEW'
    } else if (q.includes('nclt') || q.includes('241') || q.includes('oppression')) {
      document_type = 'nclt_petition'
      court_type = 'tribunal'
      template_id = 'IN_CORPORATE_NCLT_PETITION'
    }
  } else {
    practice_area = 'criminal'
    if (q.includes('quash') || q.includes('528')) {
      document_type = 'fir_quashing'
      court_type = 'high_court'
      template_id = 'IN_CRIMINAL_FIR_QUASHING_HC'
    } else if (q.includes('sessions') || q.includes('patiala')) {
      court_type = 'sessions_court'
      template_id = 'IN_CRIMINAL_BAIL_SESSIONS'
    }
  }

  const result: ClassifyResult = {
    practice_area,
    document_type,
    court_type,
    template_id
  }

  return NextResponse.json(result)
}