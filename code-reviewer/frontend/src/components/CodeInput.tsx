"use client";

import React, { useState, useRef, useEffect } from "react";
import { SUPPORTED_LANGUAGES } from "@/lib/types";
import Button from "@/components/ui/Button";

interface CodeInputProps {
  onSubmit: (code: string, language: string) => void;
  isLoading: boolean;
}

const PLACEHOLDER_CODE = `# Paste your code here for AI-powered review
# Example: Python function with potential issues

def get_user(username):
    query = f"SELECT * FROM users WHERE name = '{username}'"
    result = db.execute(query)
    return result`;

export default function CodeInput({ onSubmit, isLoading }: CodeInputProps) {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("python");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  const lineCount = (code || PLACEHOLDER_CODE).split("\n").length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim()) {
      onSubmit(code, language);
    }
  };

  const handleScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const target = e.target as HTMLTextAreaElement;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const newValue = code.substring(0, start) + "    " + code.substring(end);
      setCode(newValue);
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      }, 0);
    }
  };

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  return (
    <form onSubmit={handleSubmit} className="code-input-form">
      <div className="code-input-header">
        <div className="code-input-tabs">
          <div className="code-tab active">
            <span className="code-tab-dot" />
            Source Code
          </div>
        </div>
        <div className="code-input-controls">
          <select
            id="language-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="language-select"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.value} value={lang.value}>
                {lang.label}
              </option>
            ))}
          </select>
          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isLoading}
            disabled={!code.trim()}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="btn-icon">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            Analyze Code
          </Button>
        </div>
      </div>

      <div className="code-editor-wrapper">
        <div className="code-line-numbers" ref={lineNumbersRef}>
          {Array.from({ length: Math.max(lineCount, 20) }, (_, i) => (
            <span key={i + 1} className="line-number">
              {i + 1}
            </span>
          ))}
        </div>
        <textarea
          ref={textareaRef}
          id="code-input"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          placeholder={PLACEHOLDER_CODE}
          className="code-textarea"
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
        />
      </div>

      <div className="code-input-footer">
        <span className="code-stats">
          {code ? `${code.split("\n").length} lines · ${code.length} characters` : "Ready for input"}
        </span>
        <span className="code-hint">
          Tab for indent · Ctrl+A to select all
        </span>
      </div>
    </form>
  );
}
