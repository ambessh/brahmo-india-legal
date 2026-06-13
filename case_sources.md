# Case Sources — Legal BRAHMO Assessment

## Date of Research: 2026-06-12

## Indian Kanoon Searches Performed

1. Query: "anticipatory bail Section 482 BNSS Supreme Court"
   Results: 1847 cases found
   Top cases selected:
   - Siddharth vs State Of Uttar Pradesh — (2021) 10 SCC 1
   - Satender Kumar Antil vs Central Bureau Of Investigation — (2022) 10 SCC 51

2. Query: "FIR quashing Section 528 BNSS grounds Delhi"
   Results: 934 cases found
   Top cases selected:
   - State of Haryana vs Bhajan Lal — (1992) Supp (1) SCC 335
   - Kapoor FIR quashing Delhi HC 2026 — Section 318 BNS civil dispute

3. Query: "Section 241 Companies Act NCLT oppression minority shareholder"
   Results: 621 cases found
   Top cases selected:
   - Cyrus Investments Pvt Ltd vs Tata Sons Ltd — (2021) 9 SCC 1
   - Ravi Investments NCLT Delhi 2025 — Section 241 allowed

## Court Format Sources
- Delhi HC header: sourced from Delhi High Court official website + filed documents
- Sessions Court format: sourced from Patiala House Courts practice
- NCLT format: sourced from nclt.gov.in official petition format

## Section Mapping Sources
- IPC → BNS mapping: Bharatiya Nyaya Sanhita 2023 official gazette
- CrPC → BNSS mapping: Bharatiya Nagarik Suraksha Sanhita 2023 official gazette
- IEA → BSA mapping: Bharatiya Sakshya Adhiniyam 2023

## What I Verified vs What I Couldn't Verify
- Section mappings: verified from BNS/BNSS 2023 official government gazette
- Court formats: verified from court websites and filed documents
- Case citations: cross-referenced with Indian Kanoon API
- Knowledge nodes: based on fictional firm data provided in assessment seed data

## Knowledge Node Sources
- CONSTRAINT nodes: firm rules provided in assessment setup guide
- ANTI_PATTERN nodes: firm lessons provided in assessment setup guide  
- DECISION nodes: fictional past cases provided in assessment setup guide
- CLIENT_FACT nodes: fictional client data provided in assessment setup guide

## API Integration
- Indian Kanoon API: api.indiankanoon.org
- Search results cached in Supabase ik_case_cache table
- Top 5 results per query injected into Level 3 prompt