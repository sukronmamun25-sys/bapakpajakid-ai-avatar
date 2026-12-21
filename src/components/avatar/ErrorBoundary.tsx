import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  /** Isi pengganti bila terjadi error. */
  fallback: ReactNode
  /** Dipanggil sekali saat error tertangkap. */
  onError?: (error: Error) => void
  children: ReactNode
}

interface State {
  hasError: boolean
}

/**
 * Penangkap error sederhana. React belum punya versi hook-nya,
 * jadi ini satu-satunya class component di proyek.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[Avatar] Error tertangkap:', error, info.componentStack)
    this.props.onError?.(error)
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children
  }
}
