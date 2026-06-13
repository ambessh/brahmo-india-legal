# BRAHMO Legal AI — Template + Knowledge Engine

## Overview
A Legal AI system for Indian law firms that makes AI dramatically better by injecting court-specific templates and firm knowledge. Handles Criminal AND Corporate practice areas using ONE set of database tables.

## The Problem
Generic AI produces the same output for every law firm. A 20-attorney Delhi firm with 50 bail cases has 3 years of accumulated expertise — but every AI session starts from zero. BRAHMO fixes this.

## Three Quality Levels
| Level | What it does |
|---|---|
| Level 1 — Generic AI | No template, no firm knowledge. Generic arguments, wrong court format, uses old IPC sections |
| Level 2 — Template Only | Correct Delhi HC format, BNS compliant, structured arguments |
| Level 3 — Template + Firm Knowledge | Firm strategy injected, client facts included, real IK precedents, senior partner quality |

## Tech Stack
- **Frontend:** Next.js 15 + TypeScript + Tailwind CSS
- **Database:** Supabase (PostgreSQL)
- **AI:** Groq (llama-3.3-70b-versatile)
- **Legal Search:** Indian Kanoon API
- **Hosting:** Local (localhost:3000)

## Database Tables
- `legal_templates` — court specific system prompts
- `knowledge_nodes` — firm accumulated knowledge (20 nodes)
- `section_mappings` — IPC→BNS conversion (30 entries)
- `court_formats` — Delhi HC, Sessions Court, NCLT formats
- `ik_case_cache` — Indian Kanoon search cache

## API Routes
- `/api/classify` — auto-classifies query into practice area + court type
- `/api/inject` — fetches and ranks relevant knowledge nodes (3000 token budget)
- `/api/kanoon` — searches Indian Kanoon for real precedents
- `/api/generate` — generates all 3 levels in parallel

## Setup

### Prerequisites
- Node.js v18+
- Supabase account
- Groq API key (free)
- Indian Kanoon API key

### Installation
```bash
git clone <your-repo>
cd brahmo-india-legal
npm install
cp .env.local.example .env.local
# Add your API keys
npm run dev
```

### Environment Variables