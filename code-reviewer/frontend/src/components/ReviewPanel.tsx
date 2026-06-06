"use client";

import React, { useState } from "react";
import { CodeIssue, FilterState, Severity, IssueType, SEVERITY_CONFIG, ISSUE_TYPE_LABELS } from "@/lib/types";
import IssueCard from "@/components/IssueCard";

interface ReviewPanelProps {
  issues: CodeIssue[];
}

export default function ReviewPanel({ issues }: ReviewPanelProps) {
  const [filter, setFilter] = useState<FilterState>({
    severity: "all",
    issueType: "all",
  });

  const filteredIssues = issues.filter((issue) => {
    if (filter.severity !== "all" && issue.severity !== filter.severity) return false;
    if (filter.issueType !== "all" && issue.issue_type !== filter.issueType) return false;
    return true;
  });

  const severityCounts = {
    critical: issues.filter((i) => i.severity === "critical").length,
    warning: issues.filter((i) => i.severity === "warning").length,
    info: issues.filter((i) => i.severity === "info").length,
  };

  return (
    <div className="review-panel">
      {/* Filter bar */}
      <div className="review-filter-bar">
        <div className="filter-group">
          <label className="filter-label">Severity</label>
          <div className="filter-buttons">
            <button
              className={`filter-btn ${filter.severity === "all" ? "active" : ""}`}
              onClick={() => setFilter((f) => ({ ...f, severity: "all" }))}
            >
              All ({issues.length})
            </button>
            {(Object.keys(SEVERITY_CONFIG) as Severity[]).map((sev) => (
              <button
                key={sev}
                className={`filter-btn ${filter.severity === sev ? "active" : ""}`}
                onClick={() => setFilter((f) => ({ ...f, severity: sev }))}
                style={filter.severity === sev ? { borderColor: SEVERITY_CONFIG[sev].color, color: SEVERITY_CONFIG[sev].color } : {}}
              >
                <span className="filter-dot" style={{ backgroundColor: SEVERITY_CONFIG[sev].color }} />
                {sev.charAt(0).toUpperCase() + sev.slice(1)} ({severityCounts[sev]})
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <label className="filter-label">Type</label>
          <select
            className="filter-select"
            value={filter.issueType}
            onChange={(e) => setFilter((f) => ({ ...f, issueType: e.target.value as IssueType | "all" }))}
          >
            <option value="all">All Types</option>
            {(Object.keys(ISSUE_TYPE_LABELS) as IssueType[]).map((type) => (
              <option key={type} value={type}>
                {ISSUE_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Issue list */}
      <div className="issue-list">
        {filteredIssues.length === 0 ? (
          <div className="issue-empty">
            <span className="issue-empty-icon">✅</span>
            <p>No issues match the current filter.</p>
          </div>
        ) : (
          filteredIssues.map((issue, index) => (
            <IssueCard key={`${issue.line_number}-${issue.title}`} issue={issue} index={index} />
          ))
        )}
      </div>
    </div>
  );
}
