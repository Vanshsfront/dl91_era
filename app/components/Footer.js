export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="footer__top">
        <div className="footer__brand">
          <img src="/logo.png" alt="DL91" className="footer__logo" />
          <p className="footer__tagline">
            Underground hip-hop collective based in New Delhi.
            We don&apos;t follow trends — we light them up.
          </p>
        </div>

        <div className="footer__cols">
          <div className="footer__col">
            <h4>NAVIGATE</h4>
            <ul>
              <li><a href="#crew">Artists</a></li>
              <li><a href="#music">Music</a></li>
              <li><a href="#merch">Merch</a></li>
              <li><a href="#archive">Archive</a></li>
              <li><a href="#about">About</a></li>
            </ul>
          </div>
          <div className="footer__col">
            <h4>CONNECT</h4>
            <ul>
              <li>
                <a href="https://instagram.com/dl91era" target="_blank" rel="noopener noreferrer">
                  Instagram
                </a>
              </li>
              <li>
                <a href="https://youtube.com/@dl91era" target="_blank" rel="noopener noreferrer">
                  YouTube
                </a>
              </li>
              <li>
                <a href="https://open.spotify.com" target="_blank" rel="noopener noreferrer">
                  Spotify
                </a>
              </li>
              <li>
                <a href="https://soundcloud.com/dl91era" target="_blank" rel="noopener noreferrer">
                  SoundCloud
                </a>
              </li>
              <li>
                <a href="https://twitter.com/dl91era" target="_blank" rel="noopener noreferrer">
                  Twitter / X
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer__giant" aria-hidden="true">DL91</div>

      <div className="footer__bottom">
        <p className="footer__copyright">© 2026 DL91 ERA · ALL RIGHTS RESERVED</p>
        <p className="footer__loc">NEW DELHI · IN</p>
      </div>
    </footer>
  );
}
