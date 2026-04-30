"use client"

import { useState, useEffect } from "react"

/**
 * Debounces a value and trims leading whitespace.
 * If trimmed value is empty, returns "" (no search).
 *
 * @param {string} value - The input value
 * @param {number} delay - Debounce delay in ms
 * @returns {string} - Debounced and trimmed value
 */
export function useDebounce(value, delay = 500) {
  const [debouncedValue, setDebouncedValue] = useState("")

  useEffect(() => {
    const trimmed = value.replace(/^\s+/, "")

    const timer = setTimeout(() => {
      setDebouncedValue(trimmed)
    }, delay)

    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}
