import { ReviewRequest, ReviewResponse, CodeReviewResult } from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export class APIError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "APIError";
  }
}

/**
 * Submit code for AI review via the FastAPI backend.
 * POST /api/review
 */
export async function submitReview(request: ReviewRequest): Promise<ReviewResponse> {
  const response = await fetch(`${API_BASE_URL}/api/review`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new APIError(
      response.status,
      errorData.detail || `Review failed with status ${response.status}`
    );
  }

  return response.json();
}

// ─── Mock Data for Development ──────────────────────────────────────────────
// Used when the backend is not yet available

export function getMockReviewResult(code: string): CodeReviewResult {
  const lines = code.split("\n").length;
  const hasSQL = code.toLowerCase().includes("select") || code.toLowerCase().includes("execute");
  const hasEval = code.includes("eval(") || code.includes("exec(");
  const hasManyMethods = (code.match(/def |function |public |private /g) || []).length > 3;

  const issues = [];

  if (hasSQL) {
    issues.push({
      line_number: Math.min(2, lines),
      issue_type: "security" as const,
      severity: "critical" as const,
      title: "SQL Injection Vulnerability",
      description:
        "String interpolation used in SQL query construction. User input is directly embedded into the SQL string without sanitization, allowing an attacker to execute arbitrary SQL commands.",
      owasp_category: "A05:2025 – Injection",
      suggested_fix:
        'cursor.execute("SELECT * FROM users WHERE name = %s", (username,))',
    });
  }

  if (hasEval) {
    issues.push({
      line_number: Math.min(5, lines),
      issue_type: "security" as const,
      severity: "critical" as const,
      title: "Code Injection via eval()",
      description:
        "Use of eval() or exec() with potentially untrusted input allows arbitrary code execution. This is a severe security vulnerability.",
      owasp_category: "A05:2025 – Injection",
      suggested_fix: "Use ast.literal_eval() for safe evaluation of Python literals, or implement a proper parser.",
    });
  }

  if (hasManyMethods) {
    issues.push({
      line_number: 1,
      issue_type: "solid" as const,
      severity: "warning" as const,
      title: "Single Responsibility Principle Violation",
      description:
        "This class has too many responsibilities. It handles user management, email sending, report generation, and database operations. Each responsibility should be separated into its own class.",
      owasp_category: null,
      suggested_fix:
        "Split into UserRepository, EmailService, ReportGenerator, and BackupService classes.",
    });
  }

  issues.push({
    line_number: 1,
    issue_type: "style" as const,
    severity: "info" as const,
    title: "Missing Type Hints",
    description:
      "Function parameters and return types lack type annotations. Adding type hints improves code readability, enables static analysis, and helps catch bugs early.",
    owasp_category: null,
    suggested_fix: "def get_user(username: str) -> Optional[User]:",
  });

  issues.push({
    line_number: Math.min(3, lines),
    issue_type: "logic" as const,
    severity: "warning" as const,
    title: "Missing Error Handling",
    description:
      "Database operations are performed without try/except blocks. If the database query fails, the exception will propagate unhandled, potentially crashing the application or exposing error details to the user.",
    owasp_category: "A10:2025 – Mishandling of Exceptional Conditions",
    suggested_fix:
      "try:\n    result = db.execute(query)\nexcept DatabaseError as e:\n    logger.error(f'Database query failed: {e}')\n    raise HTTPException(status_code=500, detail='Internal server error')",
  });

  if (lines > 5) {
    issues.push({
      line_number: Math.min(4, lines),
      issue_type: "performance" as const,
      severity: "info" as const,
      title: "Consider Connection Pooling",
      description:
        "Direct database execution without connection pooling can lead to resource exhaustion under load. Consider using a connection pool for better performance.",
      owasp_category: null,
      suggested_fix: "Use SQLAlchemy's create_engine with pool_size parameter or asyncpg with a connection pool.",
    });
  }

  const criticalCount = issues.filter((i) => i.severity === "critical").length;
  const warningCount = issues.filter((i) => i.severity === "warning").length;
  const grade = criticalCount >= 2 ? "F" : criticalCount === 1 ? "D" : warningCount >= 2 ? "C" : warningCount === 1 ? "B" : "A";
  const healthScore = Math.max(0, 100 - criticalCount * 30 - warningCount * 15 - (issues.length - criticalCount - warningCount) * 5);

  return {
    overall_grade: grade,
    health_score: healthScore,
    summary: `Found ${issues.length} issues across ${lines} lines of code. ${criticalCount > 0 ? `${criticalCount} critical security vulnerability(ies) require immediate attention.` : "No critical security issues found."} ${warningCount > 0 ? `${warningCount} warning(s) should be addressed.` : ""}`,
    issues,
    refactored_code: generateRefactoredCode(code),
    debt_hours: parseFloat((criticalCount * 2.5 + warningCount * 1.0 + (issues.length - criticalCount - warningCount) * 0.3).toFixed(1)),
    breakdown: {
      security: Math.max(0, 100 - criticalCount * 40),
      logic: Math.max(0, 100 - warningCount * 20),
      style: Math.max(0, 100 - (issues.filter((i) => i.issue_type === "style").length) * 15),
      performance: Math.max(0, 100 - (issues.filter((i) => i.issue_type === "performance").length) * 20),
      solid: Math.max(0, 100 - (issues.filter((i) => i.issue_type === "solid").length) * 25),
    },
  };
}

function generateRefactoredCode(originalCode: string): string {
  if (originalCode.includes("f\"SELECT") || originalCode.includes("f'SELECT")) {
    return `from typing import Optional
import logging
from dataclasses import dataclass

logger = logging.getLogger(__name__)

@dataclass
class User:
    id: int
    name: str
    email: str

def get_user(username: str) -> Optional[User]:
    """Retrieve a user by username using parameterized queries.

    Args:
        username: The username to search for.

    Returns:
        User object if found, None otherwise.

    Raises:
        DatabaseError: If the database query fails.
    """
    try:
        query = "SELECT * FROM users WHERE name = %s"
        result = db.execute(query, (username,))
        if result:
            return User(**result)
        return None
    except DatabaseError as e:
        logger.error(f"Failed to fetch user '{username}': {e}")
        raise
`;
  }
  return `# Refactored version\n${originalCode}\n\n# TODO: Apply suggested fixes from the review above`;
}
