import { BRAND } from '../../config/brand'

const TRAITS = [
  {
    title: BRAND.personality,
    body: 'Hangat seperti teman, teliti seperti praktisi. Menjelaskan aturan dengan contoh sehari-hari sebelum istilah teknis.',
  },
  {
    title: BRAND.visualIdentity,
    body: 'Blazer hijau tua dengan badge Bapak Pajak, dasi merah, celana krem dan sepatu putih: rapi untuk kantor, tetap santai.',
  },
  {
    title: 'Fokus payroll & pajak',
    body: 'Dibuat untuk HR, staf payroll dan pemilik usaha yang ingin paham PPh 21, BPJS dan urusan gaji tanpa pusing.',
  },
]

export function About() {
  return (
    <section className="section" id="tentang" aria-labelledby="about-title">
      <div className="container">
        <p className="eyebrow">Tentang karakter</p>
        <h2 id="about-title" className="section-title">
          Siapa {BRAND.character}?
        </h2>
        <div className="card-grid">
          {TRAITS.map((trait) => (
            <article key={trait.title} className="card">
              <h3 className="card-title">{trait.title}</h3>
              <p>{trait.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
