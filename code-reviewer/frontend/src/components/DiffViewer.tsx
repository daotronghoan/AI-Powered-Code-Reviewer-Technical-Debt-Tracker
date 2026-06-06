"use client";

import React from "react";
import dynamic from "next/dynamic";

// Dynamic import to avoid SSR issues with react-diff-viewer-continued
const ReactDiffViewer = dynamic(() => import("react-diff-viewer-continued"), {
  ssr: false,
  loading: () => (
    <div className="diff-loading">
      <div className="skeleton skeleton-block" />
      <div className="skeleton skeleton-block" />
      <div className="skeleton skeleton-block" />
    </div>
  ),
});

interface DiffViewerProps {
  originalCode: string;
  refactoredCode: string;
  language?: string;
}

export default function DiffViewer({ originalCode, refactoredCode, language }: DiffViewerProps) {
  return (
    <div className="diff-viewer-container">
      <div className="diff-viewer-header">
        <div className="diff-header-left">
          <span className="diff-label diff-label-old">Original Code</span>
        </div>
        <div className="diff-header-right">
          <span className="diff-label diff-label-new">Refactored Code</span>
        </div>
      </div>
      <div className="diff-viewer-body">
        <ReactDiffViewer
          oldValue={originalCode}
          newValue={refactoredCode}
          splitView={true}
          useDarkTheme={true}
          leftTitle="Original"
          rightTitle="Refactored"
          styles={{
            variables: {
              dark: {
                diffViewerBackground: "#0d1117",
                addedBackground: "#0d2818",
                addedColor: "#7ee787",
                removedBackground: "#2d1215",
                removedColor: "#ffa198",
                wordAddedBackground: "#0d4429",
                wordRemovedBackground: "#5c2125",
                addedGutterBackground: "#0d2818",
                removedGutterBackground: "#2d1215",
                gutterBackground: "#0d1117",
                gutterBackgroundDark: "#0a0e14",
                highlightBackground: "#1c1f26",
                highlightGutterBackground: "#1c1f26",
                codeFoldGutterBackground: "#161b22",
                codeFoldBackground: "#161b22",
                emptyLineBackground: "#0d1117",
                gutterColor: "#484f58",
                addedGutterColor: "#7ee787",
                removedGutterColor: "#ffa198",
                codeFoldContentColor: "#8b949e",
                diffViewerTitleBackground: "#161b22",
                diffViewerTitleColor: "#c9d1d9",
                diffViewerTitleBorderColor: "#21262d",
              },
            },
            diffContainer: {
              borderRadius: "8px",
              overflow: "hidden",
              fontSize: "13px",
              fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            },
          }}
        />
      </div>
    </div>
  );
}
