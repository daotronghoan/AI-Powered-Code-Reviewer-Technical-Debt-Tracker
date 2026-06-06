# AI-Powered Code Reviewer & Technical Debt Tracker

## Overview

Build an AI-powered code review platform that acts as a virtual Senior Developer — analyzing submitted source code for logic flaws, OWASP Top 10:2025 security vulnerabilities, Clean Code / SOLID violations, and technical debt. The system provides actionable refactoring suggestions with side-by-side diff comparisons and a centralized Technical Debt Dashboard.

The project will be built as a **new standalone application** at `d:\gg flow\WEB\code-reviewer\`.

---

## User Review Required

> [!IMPORTANT]
> **API Key Required**: The Gemini API integration requires a valid API key. You will need to provide your `GEMINI_API_KEY` before the backend can function. The app will prompt for this in a `.env` file.

> [!IMPORTANT]
> **Tech Stack Confirmation**: Based on your proposal and research, I'm recommending the following refined stack. Please confirm:
> - **Frontend**: Next.js 15 (App Router, TypeScript) — native SSR, excellent DX
> - **Backend**: FastAPI (Python) — aligns with your existing `fastapi-tutorial`, superior async AI integration
> - **AI**: Google Gemini API (`google-genai` SDK) with Pydantic `response_schema` for guaranteed structured outputs
> - **Charts**: Recharts (SVG-based, native React components — better DX than Chart.js for this use case)
> - **Diff Viewer**: `react-diff-viewer-continued@4.2.2` for side-by-side code comparisons
> - **Styling**: Vanilla CSS with a premium dark-mode design system (no Tailwind)

> [!WARNING]
> **Tremor is NOT recommended**: Research shows Tremor has stalled in maintenance (last release Jan 2025, no React 19 support). I'm substituting with **Recharts + custom dashboard components** built with vanilla CSS for full control and longevity.

---

## Open Questions

> [!IMPORTANT]
> **1. Scope of Phase 1 (MVP)**: Your roadmap lists 3 phases. Should I build **Phase 1 + Phase 2 together** (structured JSON outputs + inline annotations + diff viewer) since Phase 1 alone (raw Markdown rendering) would feel quite basic? This would deliver a much more impressive MVP.

> [!IMPORTANT]
> **2. Language Support**: Should the initial MVP support all programming languages, or should we focus on a specific set (e.g., Python, JavaScript/TypeScript, Java, C#)?

> [!NOTE]
> **3. GitHub OAuth (Phase 3)**: Phase 3 requires a GitHub OAuth App registration and callback URL configuration. This will be deferred but the architecture will be designed to accommodate it cleanly via route groups.

---

## Architecture

```mermaid
graph TB
    subgraph Frontend ["Frontend — Next.js 15"]
        UI["Premium Dark UI"]
        CE["Code Editor Input"]
        DV["Diff Viewer"]
        DA["Dashboard & Charts"]
        IA["Inline Annotations"]
    end

    subgraph Backend ["Backend — FastAPI"]
        API["REST API Endpoints"]
        SVC["Analysis Service"]
        PM["Prompt Manager"]
        SC["Schema Validator"]
    end

    subgraph AI ["AI Layer"]
        GEM["Gemini API"]
        SP["Structured Prompts"]
        SO["Structured Outputs (JSON)"]
    end

    UI --> API
    CE --> API
    API --> SVC
    SVC --> PM
    PM --> SP
    SP --> GEM
    GEM --> SO
    SO --> SC
    SC --> API
    API --> DV
    API --> DA
    API --> IA
```

---

## Proposed Changes

### Backend — FastAPI (Python)

The backend lives at `d:\gg flow\WEB\code-reviewer\backend\` and handles all AI orchestration.

#### [NEW] Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI app, CORS, lifespan
│   ├── config.py            # Settings via pydantic-settings (.env)
│   ├── routers/
│   │   ├── __init__.py
│   │   └── review.py        # POST /api/review endpoint
│   ├── services/
│   │   ├── __init__.py
│   │   ├── analyzer.py      # Core analysis orchestrator
│   │   └── gemini_client.py # Gemini API wrapper
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── review.py        # Request/Response Pydantic models
│   │   └── ai_output.py     # Structured output schemas for Gemini
│   └── prompts/
│       ├── __init__.py
│       └── templates.py     # Few-shot prompt templates
├── requirements.txt
├── .env.example
└── run.py                   # Uvicorn entry point
```

#### [NEW] app/schemas/ai_output.py
Pydantic models that serve as `response_schema` for Gemini's structured output:

```python
class CodeIssue(BaseModel):
    line_number: int
    issue_type: Literal["logic", "security", "style", "performance", "solid"]
    severity: Literal["critical", "warning", "info"]
    title: str
    description: str
    owasp_category: Optional[str]  # e.g., "A05:2025 – Injection"
    suggested_fix: str             # Refactored code snippet

class CodeReviewResult(BaseModel):
    overall_grade: Literal["A", "B", "C", "D", "F"]
    health_score: int              # 0-100
    summary: str
    issues: List[CodeIssue]
    refactored_code: str           # Full refactored version
    debt_hours: float              # Estimated remediation hours
    breakdown: DebtBreakdown       # Per-category scores
```

This schema is passed directly to `response_schema` in the Gemini API call, **guaranteeing** valid JSON output — no regex parsing needed.

#### [NEW] app/services/gemini_client.py
- Initializes `google.genai.Client` with API key from env
- Uses `response_mime_type: "application/json"` + `response_schema: CodeReviewResult`
- Implements few-shot prompting with curated code review examples
- Handles rate limiting and error recovery

#### [NEW] app/prompts/templates.py
- System instruction that establishes the "Senior Developer" persona
- Few-shot examples covering: security flaws, SOLID violations, naming issues
- OWASP Top 10:2025 checklist embedded in the prompt context:
  - A01: Broken Access Control
  - A02: Security Misconfiguration
  - A03: Software Supply Chain Failures
  - A04: Cryptographic Failures
  - A05: Injection
  - A06: Insecure Design
  - A07: Authentication Failures
  - A08: Software/Data Integrity Failures
  - A09: Security Logging & Alerting Failures
  - A10: Mishandling of Exceptional Conditions

#### [NEW] app/routers/review.py
- `POST /api/review` — accepts `{ code: string, language: string, filename?: string }`
- Returns full `CodeReviewResult` JSON
- Includes request timing and token usage metadata

---

### Frontend — Next.js 15 (TypeScript)

The frontend lives at `d:\gg flow\WEB\code-reviewer\frontend\` and delivers the premium UI experience.

#### [NEW] Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── layout.tsx            # Root layout, fonts, metadata
│   │   ├── page.tsx              # Landing / Code Input page
│   │   ├── globals.css           # Design system & tokens
│   │   ├── review/
│   │   │   └── page.tsx          # Review results page
│   │   └── dashboard/
│   │       └── page.tsx          # Technical Debt Dashboard
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── GradeIndicator.tsx    # A/B/C/D/F circular gauge
│   │   │   └── HealthBar.tsx         # Animated health score bar
│   │   ├── CodeInput.tsx             # Monaco-style code editor
│   │   ├── ReviewPanel.tsx           # Inline annotations view
│   │   ├── DiffViewer.tsx            # Side-by-side comparison wrapper
│   │   ├── IssueCard.tsx             # Individual issue display
│   │   ├── DebtChart.tsx             # Recharts radar/bar chart
│   │   └── Header.tsx               # App navigation header
│   ├── lib/
│   │   ├── api.ts                    # Backend API client
│   │   └── types.ts                  # TypeScript interfaces
│   └── hooks/
│       └── useReview.ts              # Review submission hook
├── package.json
├── next.config.ts
└── tsconfig.json
```

#### [NEW] Design System (`globals.css`)

Premium dark-mode design system with:
- **Color palette**: Deep navy backgrounds (`#0a0e1a`, `#111827`), electric accent colors (cyan `#06d6a0`, amber `#fbbf24`, rose `#f43f5e`)
- **Typography**: Inter (body) + JetBrains Mono (code) from Google Fonts
- **Glassmorphism cards**: `backdrop-filter: blur(16px)`, subtle borders with `rgba(255,255,255,0.08)`
- **Micro-animations**: Smooth slide-in for issues, pulse animation on grade reveal, skeleton loading states
- **Grade color system**: A=emerald, B=cyan, C=amber, D=orange, F=rose

#### [NEW] Key Pages

**1. Home / Code Input Page (`page.tsx`)**
- Full-screen dark editor with syntax highlighting textarea
- Language selector dropdown
- "Analyze Code" CTA button with loading shimmer
- Animated background gradient

**2. Review Results Page (`review/page.tsx`)**
- **Header**: Grade indicator (large circular gauge) + Health Score bar + Debt Hours estimate
- **Tab Navigation**: "Issues" | "Diff View" | "Full Report"
- **Issues Tab**: Scrollable list of `IssueCard` components, filterable by severity/type
- **Diff Tab**: `react-diff-viewer-continued` showing original vs. refactored code
- **Full Report Tab**: Markdown-rendered comprehensive analysis

**3. Technical Debt Dashboard (`dashboard/page.tsx`)**
- **KPI Cards**: Overall grade, health score, total issues, debt hours
- **Radar Chart**: Category breakdown (Security, Logic, Style, Performance, SOLID)
- **Bar Chart**: Issues by severity (Critical / Warning / Info)
- **Trend line** (placeholder for multi-scan history in Phase 3)
- **Remediation Priority List**: Sorted by impact × effort

---

### Integration & Data Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend as Next.js Frontend
    participant Backend as FastAPI Backend
    participant Gemini as Gemini API

    User->>Frontend: Paste code + select language
    Frontend->>Backend: POST /api/review {code, language}
    Backend->>Backend: Build few-shot prompt
    Backend->>Gemini: generate_content(prompt, schema=CodeReviewResult)
    Gemini-->>Backend: Structured JSON response
    Backend-->>Frontend: CodeReviewResult JSON
    Frontend->>Frontend: Render Grade + Issues + Diff + Dashboard
    Frontend-->>User: Interactive review experience
```

---

## Implementation Phases

### Phase 1+2 (Combined MVP) — *This Implementation*
- [x] Full backend with Gemini structured outputs
- [x] Premium dark-mode frontend
- [x] Code input with language detection
- [x] Structured issue annotations with line numbers
- [x] Side-by-side diff viewer (original vs. refactored)
- [x] Technical Debt Dashboard with Recharts
- [x] Grade + Health Score system

### Phase 3 (Future — Deferred)
- [ ] GitHub OAuth integration
- [ ] Repository selection & cloning
- [ ] Multi-file project analysis
- [ ] Historical trend tracking (database persistence)
- [ ] PR webhook integration

---

## Verification Plan

### Automated Tests
1. **Backend**: Run `uvicorn` dev server, verify `POST /api/review` returns valid `CodeReviewResult` schema
2. **Frontend**: Run `npm run dev`, verify all pages render without errors
3. **Integration**: Submit sample code snippets (Python with known vulnerabilities, JS with style issues) and verify the full round-trip

### Manual Verification
- Browser test: Navigate through all three pages (Input → Review → Dashboard)
- Verify diff viewer renders correctly with syntax highlighting
- Verify charts render with real data from the AI response
- Test responsive layout on different viewport sizes
- Verify loading states and error handling (invalid API key, empty input, etc.)

### Sample Test Inputs
```python
# Test input 1: Security vulnerability (SQL Injection)
def get_user(username):
    query = f"SELECT * FROM users WHERE name = '{username}'"
    return db.execute(query)

# Test input 2: SOLID violation + code smell
class UserManager:
    def create_user(self, data): ...
    def send_email(self, user): ...
    def generate_report(self, user): ...
    def backup_database(self): ...
```
