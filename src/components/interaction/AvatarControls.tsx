import { ACTION_INFO, ACTION_ORDER, EXPRESSION_INFO, EXPRESSION_ORDER } from '../../character/catalog'
import { countSupported } from '../../character/capabilities'
import { characterStore, useCharacter } from '../../character/characterStore'
import type { AvatarAction, AvatarExpression, ModelCapabilities } from '../../character/types'

/**
 * Panel uji gerakan dan ekspresi. Ini pratinjau manual: belum ada AI yang memilih.
 * Tombol untuk kemampuan yang tidak ada di model dinonaktifkan, dengan alasannya.
 */
export function AvatarControls() {
  const action = useCharacter((s) => s.action)
  const expression = useCharacter((s) => s.expression)
  const capabilities = useCharacter((s) => s.capabilities)
  const info = EXPRESSION_INFO[expression]

  return (
    <section className="panel" aria-labelledby="controls-title">
      <div className="panel-head">
        <h2 id="controls-title" className="panel-title">
          Gerakan & ekspresi
        </h2>
        <span className="label-mono">Pratinjau manual</span>
      </div>

      <p className="emotion-status" role="status" aria-live="polite">
        <span className="emotion-dot" style={{ backgroundColor: info.color }} aria-hidden="true" />
        <strong>
          {ACTION_INFO[action].label} · {info.label}
        </strong>
        <span className="muted">{ACTION_INFO[action].description}</span>
      </p>

      <ButtonGroup
        label="Gerakan"
        items={ACTION_ORDER}
        current={action}
        getLabel={(a) => ACTION_INFO[a].label}
        isSupported={(a) => a === 'idle' || capabilities.actions[a].source !== 'none'}
        onSelect={(a) => characterStore.setAction(a)}
      />
      <ButtonGroup
        label="Ekspresi"
        items={EXPRESSION_ORDER}
        current={expression}
        getLabel={(e) => EXPRESSION_INFO[e].label}
        isSupported={(e) => e === 'neutral' || capabilities.expressions[e].source !== 'none'}
        onSelect={(e) => characterStore.setExpression(e)}
      />

      <CapabilityNote capabilities={capabilities} />
    </section>
  )
}

interface ButtonGroupProps<T extends AvatarAction | AvatarExpression> {
  label: string
  items: T[]
  current: T
  getLabel: (item: T) => string
  isSupported: (item: T) => boolean
  onSelect: (item: T) => void
}

function ButtonGroup<T extends AvatarAction | AvatarExpression>({
  label,
  items,
  current,
  getLabel,
  isSupported,
  onSelect,
}: ButtonGroupProps<T>) {
  return (
    <div className="control-group">
      <span className="label-mono">{label}</span>
      <div className="emotion-buttons" role="group" aria-label={label}>
        {items.map((item) => {
          const supported = isSupported(item)
          return (
            <button
              key={item}
              type="button"
              className="pill"
              aria-pressed={item === current}
              disabled={!supported}
              title={supported ? undefined : 'Model yang terpasang tidak punya data untuk ini'}
              onClick={() => onSelect(item)}
            >
              {getLabel(item)}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function CapabilityNote({ capabilities }: { capabilities: ModelCapabilities }) {
  if (capabilities.kind === 'unknown') {
    return <p className="panel-help">Memeriksa kemampuan model…</p>
  }
  if (capabilities.kind === 'placeholder') {
    return (
      <p className="panel-help">
        Avatar placeholder: semua gerakan dan ekspresi digerakkan kode sebagai contoh. Model 3D asli hanya akan
        menampilkan yang benar-benar ada di file-nya.
      </p>
    )
  }
  const count = countSupported(capabilities)
  if (capabilities.kind === 'sprite') {
    return (
      <p className="panel-help">
        Versi gambar: {count.expressions} dari {count.totalExpressions} ekspresi dan {count.actions} dari{' '}
        {count.totalActions} gerakan punya gambarnya. Menyapa dan mendengarkan belum ada di character sheet, jadi
        tombolnya abu-abu.
      </p>
    )
  }
  return (
    <p className="panel-help">
      Model 3D: {count.actions} dari {count.totalActions} gerakan dan {count.expressions} dari {count.totalExpressions}{' '}
      ekspresi tersedia di file. Tombol abu-abu berarti datanya tidak ada di model.
      {capabilities.morphTargetNames.length === 0 && ' Model ini tidak punya morph target wajah.'}
    </p>
  )
}
