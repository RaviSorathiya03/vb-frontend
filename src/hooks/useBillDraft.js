import { useCallback } from "react";

const BILL_DRAFT_KEY = "bill-draft";

export function useBillDraft(billType = "default") {
  const key = `${BILL_DRAFT_KEY}-${billType}`;

  // Get draft from localStorage
  const getDraft = useCallback(() => {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }, [key]);

  // Set draft to localStorage
  const setDraft = useCallback((draft) => {
    try {
      localStorage.setItem(key, JSON.stringify(draft));
    } catch { /* ignore localStorage errors */ }
  }, [key]);

  // Clear draft from localStorage
  const clearDraft = useCallback(() => {
    try {
      localStorage.removeItem(key);
    } catch { /* ignore localStorage errors */ }
  }, [key]);

  return { getDraft, setDraft, clearDraft };
} 