import PageLayout from '../components/layout/PageLayout'
import Header from '../components/layout/Header'
import WelcomeImage from '../assets/welcome-illustration.png'
import '../styles/Welcome.css'

type WelcomeProps = {
  onSignIn: () => void
  onCreateAccount: () => void
}

/*function CraftIllustration() {
  return (
    <svg
      className="craft-illustration"
      viewBox="0 0 720 390"
      role="img"
      aria-labelledby="craft-title craft-description"
    >
      <title id="craft-title">A maker's collection of craft supplies</title>
      <desc id="craft-description">
        Yarn skeins, thread spools, embroidery floss, and knitting needles
        arranged in a warm, cozy still life.
      </desc>

      <ellipse
        cx="360"
        cy="337"
        rx="290"
        ry="25"
        fill="#ded5c5"
        opacity=".55"
      />

      <g fill="none" stroke="#89977d" strokeWidth="5" strokeLinecap="round">
        <path d="M106 286 C90 210 115 142 170 91" />
        <path
          d="M121 220 C73 211 63 174 68 151 C102 155 128 183 121 220Z"
          fill="#a8b49a"
        />
        <path
          d="M137 177 C111 131 132 98 157 82 C177 112 169 149 137 177Z"
          fill="#c0c8ad"
        />
        <path d="M596 284 C626 218 615 156 567 107" />
        <path
          d="M610 217 C657 205 670 170 666 145 C631 152 605 179 610 217Z"
          fill="#a8b49a"
        />
        <path
          d="M586 172 C607 128 585 96 560 81 C542 112 550 147 586 172Z"
          fill="#c0c8ad"
        />
      </g>

      <g transform="rotate(-13 252 190)">
        <ellipse cx="251" cy="190" rx="77" ry="51" fill="#c77c59" />
        <path
          d="M185 183 Q250 132 317 184 M185 197 Q251 247 317 195 M201 157 Q250 221 302 155 M201 224 Q253 159 302 225"
          fill="none"
          stroke="#e4a17e"
          strokeWidth="5"
          opacity=".85"
        />
        <path
          d="M191 190 Q250 168 310 190"
          fill="none"
          stroke="#a85f43"
          strokeWidth="3"
        />
      </g>

      <g transform="rotate(12 474 177)">
        <ellipse cx="474" cy="177" rx="78" ry="52" fill="#d9b978" />
        <path
          d="M406 170 Q475 118 542 171 M406 185 Q474 236 542 184 M423 145 Q475 208 525 145 M423 211 Q474 148 525 211"
          fill="none"
          stroke="#f0d69c"
          strokeWidth="5"
          opacity=".9"
        />
        <path
          d="M414 177 Q474 154 535 177"
          fill="none"
          stroke="#bd9b58"
          strokeWidth="3"
        />
      </g>

      <path
        d="M183 222 Q360 254 537 222 L505 324 Q360 356 215 324Z"
        fill="#b98b62"
      />
      <path
        d="M183 222 Q360 252 537 222 L529 247 Q360 278 191 247Z"
        fill="#d2a477"
      />
      <path
        d="M215 265 Q360 292 505 265 M207 290 Q360 318 513 290"
        fill="none"
        stroke="#9d704e"
        strokeWidth="7"
        opacity=".75"
      />
      <path
        d="M240 238 L260 331 M295 247 L307 341 M360 252 L360 347 M425 247 L413 341 M480 238 L460 331"
        stroke="#e3bb91"
        strokeWidth="5"
        opacity=".75"
      />

      <g transform="rotate(9 294 263)">
        <ellipse cx="294" cy="263" rx="69" ry="43" fill="#a8b49a" />
        <path
          d="M234 256 Q294 214 354 256 M234 269 Q294 310 354 269 M248 237 Q294 287 340 237 M248 289 Q294 240 340 289"
          fill="none"
          stroke="#d1d9c4"
          strokeWidth="5"
        />
      </g>

      <g transform="rotate(-8 431 267)">
        <ellipse cx="431" cy="267" rx="68" ry="43" fill="#e8d8c2" />
        <path
          d="M372 259 Q431 218 490 259 M372 273 Q431 314 490 273 M386 241 Q431 291 476 241 M386 292 Q431 243 476 292"
          fill="none"
          stroke="#fff4e5"
          strokeWidth="5"
        />
      </g>

      <g transform="translate(112 275) rotate(-12)">
        <rect x="0" y="0" width="27" height="66" rx="7" fill="#c77c59" />
        <rect x="-5" y="-5" width="37" height="9" rx="4" fill="#8e5d47" />
        <rect x="-5" y="61" width="37" height="9" rx="4" fill="#8e5d47" />
        <path
          d="M2 15 H25 M2 23 H25 M2 31 H25 M2 39 H25 M2 47 H25"
          stroke="#edb08e"
          strokeWidth="3"
        />
      </g>

      <g transform="translate(568 273) rotate(12)">
        <rect x="0" y="0" width="27" height="66" rx="7" fill="#d9b978" />
        <rect x="-5" y="-5" width="37" height="9" rx="4" fill="#a88a55" />
        <rect x="-5" y="61" width="37" height="9" rx="4" fill="#a88a55" />
        <path
          d="M2 15 H25 M2 23 H25 M2 31 H25 M2 39 H25 M2 47 H25"
          stroke="#f5e0ae"
          strokeWidth="3"
        />
      </g>

      <g stroke="#786b5b" strokeWidth="5" strokeLinecap="round">
        <path d="M271 94 L434 246" />
        <path d="M292 83 L455 235" />
      </g>
      <g fill="#c77c59">
        <circle cx="268" cy="91" r="5" />
        <circle cx="289" cy="80" r="5" />
      </g>

      <g
        transform="translate(520 107) rotate(25)"
        fill="none"
        stroke="#786b5b"
        strokeWidth="5"
      >
        <circle cx="0" cy="0" r="13" />
        <circle cx="0" cy="38" r="13" />
        <path d="M10 9 L61 55 M10 29 L61 -16" />
      </g>
    </svg>
  )
}

function Brand() {
  return (
    <header className="brand">
      <div className="brand-mark" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div>
        <p className="brand-name">Bobbins &amp; Bins</p>
        <p className="brand-tagline">For every skein, spool &amp; stitch.</p>
      </div>
    </header>
  )
}*/

export default function Welcome({ onSignIn, onCreateAccount }: WelcomeProps) {
  return (
    <PageLayout className="welcome-page" width="narrow">
      {/*<Brand />*/}
      <Header />
      <section className="welcome-card" aria-labelledby="welcome-heading">
        <div className="artwork-wrap">
          {/*<CraftIllustration />*/}
          <img src={WelcomeImage} alt="Bobbins & Bins" width={390} />
        </div>

        <div className="welcome-copy">
          <p className="eyebrow">A little more room to create</p>
          <h1 id="welcome-heading">Your stash, all in one place.</h1>
          <p className="welcome-description">
            Keep track of the yarn, thread, and supplies you love — so you can
            spend less time searching and more time making.
          </p>

          <div className="welcome-actions">
            <button
              className="button button-primary"
              type="button"
              onClick={onSignIn}
            >
              Sign In
            </button>
            <button
              className="button button-secondary"
              type="button"
              onClick={onCreateAccount}
            >
              Create an Account
            </button>
          </div>

          <p className="welcome-footnote">
            A cozy home for everything in your craft stash.
          </p>
        </div>
      </section>

      <footer className="page-footer">
        Made for makers, one skein at a time.
      </footer>
    </PageLayout>
  )
}
