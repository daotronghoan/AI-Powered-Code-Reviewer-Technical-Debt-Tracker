// ─── AI Structured Output Types ───────────────────────────────────────────────
// These mirror the Pydantic schemas from the FastAPI backend (schemas/ai_output.py)

export type IssueType = "logic" | "security" | "style" | "performance" | "solid";
export type Severity = "critical" | "warning" | "info";
export type Grade = "A" | "B" | "C" | "D" | "F";

export interface CodeIssue {
  line_number: number;
  issue_type: IssueType;
  severity: Severity;
  title: string;
  description: string;
  owasp_category: string | null;
  suggested_fix: string;
}

export interface DebtBreakdown {
  security: number;   // 0-100
  logic: number;      // 0-100
  style: number;      // 0-100
  performance: number; // 0-100
  solid: number;      // 0-100
}

export interface CodeReviewResult {
  overall_grade: Grade;
  health_score: number;        // 0-100
  summary: string;
  issues: CodeIssue[];
  refactored_code: string;
  debt_hours: number;
  breakdown: DebtBreakdown;
}

// ─── API Request/Response Types ──────────────────────────────────────────────

export interface ReviewRequest {
  code: string;
  language: string;
  filename?: string;
}

export interface ReviewResponse {
  result: CodeReviewResult;
  processing_time_ms: number;
  token_usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

// ─── UI State Types ─────────────────────────────────────────────────────────

export type ReviewTab = "issues" | "diff" | "report";

export interface FilterState {
  severity: Severity | "all";
  issueType: IssueType | "all";
}

// ─── Language Options ────────────────────────────────────────────────────────

export const SUPPORTED_LANGUAGES = [
  { value: "python", label: "Python" },
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "java", label: "Java" },
  { value: "csharp", label: "C#" },
  { value: "cpp", label: "C++" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "php", label: "PHP" },
  { value: "ruby", label: "Ruby" },
  { value: "swift", label: "Swift" },
  { value: "kotlin", label: "Kotlin" },
] as const;

// ─── Grade Color Mapping ────────────────────────────────────────────────────

export const GRADE_CONFIG: Record<Grade, { color: string; bg: string; label: string }> = {
  A: { color: "#10b981", bg: "rgba(16, 185, 129, 0.15)", label: "Excellent" },
  B: { color: "#06b6d4", bg: "rgba(6, 182, 212, 0.15)", label: "Good" },
  C: { color: "#f59e0b", bg: "rgba(245, 158, 11, 0.15)", label: "Fair" },
  D: { color: "#f97316", bg: "rgba(249, 115, 22, 0.15)", label: "Poor" },
  F: { color: "#ef4444", bg: "rgba(239, 68, 68, 0.15)", label: "Critical" },
};

export const SEVERITY_CONFIG: Record<Severity, { color: string; bg: string; icon: string }> = {
  critical: { color: "#ef4444", bg: "rgba(239, 68, 68, 0.15)", icon: "🔴" },
  warning:  { color: "#f59e0b", bg: "rgba(245, 158, 11, 0.15)", icon: "🟡" },
  info:     { color: "#06b6d4", bg: "rgba(6, 182, 212, 0.15)", icon: "🔵" },
};

export const ISSUE_TYPE_LABELS: Record<IssueType, string> = {
  logic: "Logic Error",
  security: "Security",
  style: "Code Style",
  performance: "Performance",
  solid: "SOLID Principle",
};
