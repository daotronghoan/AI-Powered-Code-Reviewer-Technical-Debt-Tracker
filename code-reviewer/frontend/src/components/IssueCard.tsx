"use client";

import React from "react";
import { CodeIssue, SEVERITY_CONFIG, ISSUE_TYPE_LABELS } from "@/lib/types";
import Badge from "@/components/ui/Badge";

interface IssueCardProps {
  issue: CodeIssue;
  index: number;
}

export default function IssueCard({ issue, index }: IssueCardProps) {
  const severityConfig = SEVERITY_CONFIG[issue.severity];

  return (
    <div
      className="issue-card"
      style={{
        borderLeftColor: severityConfig.color,
        animationDelay: `${index * 80}ms`,
      }}
    >
      <div className="issue-card-header">
        <div className="issue-card-badges">
          <Badge type="severity" value={issue.severity} />
          <Badge type="issueType" value={issue.issue_type} />
          {issue.owasp_category && (
            <span className="badge badge-owasp">{issue.owasp_category}</span>
          )}
        </div>
        <span className="issue-line-number">Line {issue.line_number}</span>
      </div>

      <h3 className="issue-card-title">{issue.title}</h3>
      <p className="issue-card-description">{issue.description}</p>

      {issue.suggested_fix && (
        <div className="issue-card-fix">
          <div className="issue-fix-header">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
            Suggested Fix
          </div>
          <pre className="issue-fix-code">
            <code>{issue.suggested_fix}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
