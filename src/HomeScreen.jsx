export default function HomeScreen({ onChoose }) {
  return (
    <section className="pottery-home" aria-labelledby="home-title">
      <header>
        <h1 id="home-title">Gama Studio 🏺</h1>
        <p>Shape clay with your hands, right in your browser.</p>
      </header>

      <div className="mode-cards">
        <article className="mode-card">
          <h2>Solo Studio</h2>
          <p>Sculpt a vase, paint it with your fingertips, and keep it on your pottery shelf.</p>
          <button type="button" onClick={() => onChoose('solo')}>
            Enter Solo Studio
          </button>
        </article>

        <article className="mode-card">
          <h2>Blind Pottery Challenge</h2>
          <p>Only your friend sees the target. You have 60 seconds to shape it from their clues.</p>
          <button type="button" onClick={() => onChoose('friends')}>
            Play with Friends
          </button>
        </article>
      </div>
    </section>
  )
}
