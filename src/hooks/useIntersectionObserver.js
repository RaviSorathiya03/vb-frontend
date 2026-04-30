"use client"

import { useEffect, useState } from "react"

/**
 * A custom hook that observes when an element intersects the viewport
 *
 * @param {Object} options - Intersection observer options
 * @param {number} options.threshold - A number between 0 and 1 indicating the percentage of the element that needs to be visible
 * @param {string} options.root - The element that is used as the viewport for checking visibility
 * @param {string} options.rootMargin - Margin around the root element
 * @returns {[React.RefObject, boolean]} - A tuple containing the ref to attach to the element and whether the element is visible
 */
export function useIntersectionObserver({ threshold = 0, root = null, rootMargin = "0px" } = {}) {
  const [ref, setRef] = useState(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (ref == null) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Update our state when observer callback fires
        setIsVisible(entry.isIntersecting)
      },
      {
        threshold,
        root,
        rootMargin,
      },
    )

    observer.observe(ref)

    return () => {
      if (ref) {
        observer.unobserve(ref)
      }
    }
  }, [ref, threshold, root, rootMargin])

  return [setRef, isVisible]
}

