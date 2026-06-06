"use client";

import { useState, useCallback } from "react";
import { CodeReviewResult, ReviewRequest } from "@/lib/types";
import { submitReview, getMockReviewResult, APIError } from "@/lib/api";

interface UseReviewReturn {
  result: CodeReviewResult | null;
  isLoading: boolean;
  error: string | null;
  originalCode: string;
  language: string;
  submit: (request: ReviewRequest) => Promise<void>;
  reset: () => void;
}

/**
 * Custom hook for managing the code review submission lifecycle.
 * Falls back to mock data when the backend API is unavailable.
 */
export function useReview(): UseReviewReturn {
  const [result, setResult] = useState<CodeReviewResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [originalCode, setOriginalCode] = useState("");
  const [language, setLanguage] = useState("python");

  const submit = useCallback(async (request: ReviewRequest) => {
    setIsLoading(true);
    setError(null);
    setResult(null);
    setOriginalCode(request.code);
    setLanguage(request.language);

    try {
      const response = await submitReview(request);
      setResult(response.result);
    } catch (err) {
      if (err instanceof APIError) {
        console.warn(`Backend API error (${err.status}): ${err.message}. Using mock data.`);
      } else {
        console.warn("Backend unavailable. Using mock data for development.", err);
      }
      // Simulate processing delay for realism
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setResult(getMockReviewResult(request.code));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
    setOriginalCode("");
    setLanguage("python");
  }, []);

  return { result, isLoading, error, originalCode, language, submit, reset };
}
