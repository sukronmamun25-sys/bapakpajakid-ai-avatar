import { lazy, Suspense, useCallback, useRef, useState } from 'react'
import type { AvatarSourceState } from '../../hooks/useAvatarSource'
import { useIsVisible } from '../../hooks/useIsVisible'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { useWebGLSupport } from '../../hooks/useWebGLSupport'
import { ErrorBoundary } from './ErrorBoundary'
import { StageLoading } from './StageLoading'

const AvatarCanvas = lazy(() => import('./AvatarCanvas'))

interface Props {
  avatar: AvatarSourceState
}

/**
 * Area avatar 3D beserta semua keadaannya:
 * memeriksa model, memuat, siap, model gagal, WebGL tidak ada, kanvas error.
 */
export function AvatarStage({ avatar }: Props) {
  const webgl = useWebGLSupport()
  const reducedMotion = usePrefersReducedMotion()
  const [crashMessage, setCrashMessage] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const frameRef = useRef<HTMLDivElement>(null)
  const visible = useIsVisible(frameRef)

  const handleContextLost = useCallback(() => {
    setCrashMessage('Tampilan 3D berhenti karena kartu grafis perangkat sedang sibuk.')
  }, [])

  const retry = () => {
    setCrashMessage(null)
    setAttempt((n) => n + 1)
  }

  const sourceLabel =
    avatar.source === 'model' ? 'Model 3D' : avatar.source === 'placeholder' ? 'Placeholder' : 'Memeriksa model'

  return (
    <section className="stage" id="avatar" aria-labelledby="stage-title">
      <h2 id="stage-title" className="visually-hidden">
        Avatar 3D Bapak Pajak
      </h2>

      <div className="stage-chips">
        <span className={`chip chip-${avatar.source}`}>{sourceLabel}</span>
        {webgl && !crashMessage && <span className="chip chip-quiet">Geser untuk memutar</span>}
      </div>

      <div className="stage-frame" ref={frameRef}>
        {!webgl ? (
          <StageMessage
            title="3D belum bisa tampil di sini"
            body="Browser atau perangkat ini tidak mendukung WebGL. Coba buka dengan Chrome, Safari atau Firefox versi terbaru."
          />
        ) : crashMessage ? (
          <StageMessage
            title="Avatar berhenti sebentar"
            body={crashMessage}
            actionLabel="Muat ulang avatar"
            onAction={retry}
          />
        ) : avatar.source === 'checking' ? (
          <StageLoading label="Memeriksa model 3D…" />
        ) : (
          <ErrorBoundary
            key={attempt}
            onError={(error) => setCrashMessage(`Tampilan 3D gagal dibuat (${error.message}).`)}
            fallback={null}
          >
            <Suspense fallback={<StageLoading label="Menyiapkan area 3D…" />}>
              <AvatarCanvas
                source={avatar.source}
                reducedMotion={reducedMotion}
                active={visible}
                onModelError={avatar.reportModelError}
                onContextLost={handleContextLost}
              />
            </Suspense>
          </ErrorBoundary>
        )}
      </div>

      {avatar.modelError && (
        <p className="stage-note stage-note-warning" role="status">
          File model 3D ditemukan tapi tidak bisa dibuka, jadi yang tampil placeholder. Periksa file{' '}
          <code>public/models/bapak-pajak.glb</code>.
        </p>
      )}
      {avatar.source === 'placeholder' && !avatar.modelError && (
        <p className="stage-note">Ini avatar sementara dari bentuk dasar. Model 3D asli Bapak Pajak belum dipasang.</p>
      )}
    </section>
  )
}

interface StageMessageProps {
  title: string
  body: string
  actionLabel?: string
  onAction?: () => void
}

function StageMessage({ title, body, actionLabel, onAction }: StageMessageProps) {
  return (
    <div className="stage-state stage-state-error" role="alert">
      <strong>{title}</strong>
      <span>{body}</span>
      {actionLabel && onAction && (
        <button type="button" className="btn btn-secondary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  )
}
