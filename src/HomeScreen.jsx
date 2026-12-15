function Vase({ className = '', variant = false }) {
  return (
    <svg className={className} viewBox="0 0 220 260" fill="none" aria-hidden="true">
      <path d={variant ? 'M80 30 Q110 20 140 30 L137 65 C139 92 187 103 184 158 Q182 215 150 235 L70 235 Q38 215 36 158 C33 103 81 92 83 65 Z' : 'M83 25 Q110 18 137 25 L133 60 C135 82 178 93 185 134 Q199 191 153 233 Q110 247 67 233 C21 191 21 139 43 111 Q56 91 87 60 Z'} fill="currentColor" />
      <path d="M82 26 Q110 34 138 26 M52 124 Q110 140 175 124 M45 145 Q110 161 183 145 M48 169 Q110 185 181 169 M58 193 Q110 207 171 193" stroke="var(--cream)" strokeWidth="2" opacity=".4" />
    </svg>
  )
}

export default function HomeScreen({ onChoose }) {
  return (
    <section className="pottery-home" aria-labelledby="home-title">
      <nav className="home-nav" aria-label="Main navigation">
        <a className="wordmark" href="#">gama<span>STUDIO</span></a>
        <span className="nav-note">A little clay. A little play.</span>
        <button className="nav-cta" onClick={() => onChoose('solo')}>Enter the studio <span aria-hidden="true">↗</span></button>
      </nav>

      <div className="home-grid">
        <header className="hero-panel">
          <p className="eyebrow">THE HANDS-ON, BROWSER-BASED POTTERY STUDIO</p>
          <h1 id="home-title">Shape<br />something<br /><em>yours.</em></h1>
          <p className="hero-copy">A lump of clay. Your two hands. Endless possibilities. Slow down and make a little something.</p>
          <button onClick={() => onChoose('solo')}>Let’s make pottery <span aria-hidden="true">↗</span></button>
          <span className="hero-footnote">NO MESS. NO KILN. JUST YOU.</span>
        </header>

        <div className="vase-panel" aria-label="Illustration of a handmade terracotta vase">
          <span className="panel-caption">MADE OF SMALL, HAPPY ACCIDENTS</span>
          <div className="vase-display"><Vase className="hero-vase" /><div className="vase-plinth" /></div>
          <span className="handwritten">Perfectly imperfect.</span>
          <span className="vase-number">THE GAMA WAY / 001</span>
        </div>

        <div className="studio-stamp" aria-label="Gama Studio. Shape, paint, keep.">
          <span>GOOD THINGS TAKE SHAPE</span>
          <div className="stamp-outline"><span>the</span><strong>GAMA<br />STUDIO</strong><span>pottery & play</span></div>
          <span>WITH YOUR OWN TWO HANDS</span>
        </div>

        <article className="mode-card solo-card">
          <div className="card-top"><span className="eyebrow">01 / YOUR OWN LITTLE ESCAPE</span><Vase className="card-vase" /></div>
          <h2>Solo studio</h2>
          <p>Find your rhythm. Shape a vase, paint with your fingertips, and give it a place on your shelf.</p>
          <button onClick={() => onChoose('solo')}>Make it yours <span aria-hidden="true">↗</span></button>
        </article>

        <article className="mode-card friends-card">
          <div className="card-top"><span className="eyebrow">02 / A LITTLE FRIENDLY CHAOS</span><div className="vase-pair"><Vase className="card-vase" /><Vase className="card-vase" variant /></div></div>
          <h2>Better together.</h2>
          <p>One friend sees the vase. The other shapes it. Sixty seconds, a few clues, and plenty of surprises.</p>
          <button onClick={() => onChoose('friends')}>Play with friends <span aria-hidden="true">↗</span></button>
        </article>

        <aside className="ritual-panel"><span className="eyebrow">YOUR LITTLE CREATIVE RITUAL</span><p>Shape.<br />Paint.<br />Keep.<br /><em>Repeat.</em></p><span>Use your webcam for hand gestures,<br />or settle in with your mouse or trackpad.</span></aside>
      </div>
      <footer className="home-footer"><span>GAMA STUDIO</span><span>Less scrolling. More shaping.</span><span>Designed by Sreejitha Nitturu</span></footer>
    </section>
  )
}
