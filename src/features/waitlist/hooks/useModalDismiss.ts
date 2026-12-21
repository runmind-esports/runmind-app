'use client'

import { useEffect } from 'react'

// Shared by WaitlistModal and LoginModal -- both close on Esc in addition
// to their own X button and a click on the backdrop (handled inline by
// each modal via onClick + stopPropagation).
export function useModalDismiss(isOpen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])
}
