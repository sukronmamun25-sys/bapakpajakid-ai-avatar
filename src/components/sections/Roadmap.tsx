interface Milestone {
  label: string
  title: string
  body: string
  status: 'done' | 'waiting'
  statusLabel: string
}

/** Status jujur tiap tahap. Ubah saat sprint berikutnya disetujui. */
const MILESTONES: Milestone[] = [
  {
    label: 'Sprint 1',
    title: 'Fondasi web',
    body: 'Halaman, area 3D, avatar placeholder, indikator emosi, tampilan HP dan desktop, dokumentasi.',
    status: 'done',
    statusLabel: 'Sudah ada',
  },
  {
    label: 'Sprint 2',
    title: 'Mesin karakter',
    body: 'Pengendali gerakan dan ekspresi yang hanya memakai kemampuan yang ada di model, plus alat inspeksi GLB.',
    status: 'done',
    statusLabel: 'Sudah ada',
  },
  {
    label: 'Berikutnya',
    title: 'Model 3D asli',
    body: 'Memasang GLB Bapak Pajak yang lisensinya jelas, lalu mengecek gerakan dan ekspresi yang benar-benar ada.',
    status: 'waiting',
    statusLabel: 'Menunggu file GLB',
  },
  {
    label: 'Nanti',
    title: 'Tanya-jawab dan suara',
    body: 'Chat AI tentang payroll dan pajak, lalu percakapan suara. Belum dirancang detailnya.',
    status: 'waiting',
    statusLabel: 'Belum dibangun',
  },
]

export function Roadmap() {
  return (
    <section className="section section-tinted" id="roadmap" aria-labelledby="roadmap-title">
      <div className="container">
        <p className="eyebrow">Roadmap</p>
        <h2 id="roadmap-title" className="section-title">
          Apa yang sudah jalan, apa yang belum
        </h2>
        <ol className="roadmap">
          {MILESTONES.map((item) => (
            <li key={item.title} className={`roadmap-item roadmap-${item.status}`}>
              <span className="label-mono">{item.label}</span>
              <h3 className="card-title">{item.title}</h3>
              <p>{item.body}</p>
              <span className={`status status-${item.status}`}>{item.statusLabel}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
