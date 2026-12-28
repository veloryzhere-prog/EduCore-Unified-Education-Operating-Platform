import {GraduationCap} from 'lucide-react';

export function EduCoreLoadingMark({compact=false}:{compact?:boolean}) {
  return (
    <span className={compact ? 'ec-loading-mark ec-loading-mark--compact' : 'ec-loading-mark'} aria-hidden="true">
      <svg viewBox="0 0 88 72" fill="none" focusable="false">
        <path className="ec-loading-book-shadow" d="M11 56.5C23 53.5 35 54.5 44 61C53 54.5 65 53.5 77 56.5" />
        <path className="ec-loading-page ec-loading-page--left" d="M44 19.5C34.5 14.5 23.5 13.5 12 16.5V54C24 51 35 52.5 44 60V19.5Z" />
        <path className="ec-loading-page ec-loading-page--right" d="M44 19.5C53.5 14.5 64.5 13.5 76 16.5V54C64 51 53 52.5 44 60V19.5Z" />
        <path className="ec-loading-writing-line ec-loading-writing-line--one" d="M19 28.5C26 26.5 33 27.5 38.5 30" />
        <path className="ec-loading-writing-line ec-loading-writing-line--two" d="M19 36C26 34.5 33 35.5 38.5 38" />
        <path className="ec-loading-writing-line ec-loading-writing-line--three" d="M49.5 30C55 27.5 62 26.5 69 28.5" />
        <path className="ec-loading-writing-line ec-loading-writing-line--four" d="M49.5 38C55 35.5 62 34.5 69 36" />
        <path className="ec-loading-book-spine" d="M44 19.5V60" />
        <path className="ec-loading-book-foot" d="M12 54C24 51 35 52.5 44 60C53 52.5 64 51 76 54" />
      </svg>
    </span>
  );
}

export function LoadingScreen() {
  return (
    <main id="main" className="ec-loading-screen" aria-busy="true">
      <div className="ec-loading-frame">
        <header className="ec-loading-brand">
          <span className="ec-loading-brand-mark"><GraduationCap size={19} strokeWidth={1.8}/></span>
          <span className="ec-loading-brand-name">EduCore</span>
          <span className="ec-loading-brand-label">STUDENT SPACE</span>
        </header>

        <section className="ec-loading-message" aria-label="Loading your learning space">
          <EduCoreLoadingMark/>
          <span className="ec-loading-kicker">A MOMENT TO GET READY</span>
          <h1>Your learning space is getting ready.</h1>
          <p role="status" aria-live="polite">Bringing your classes, resources and progress together.</p>
          <div className="ec-loading-progress" aria-hidden="true"><span/></div>
        </section>

        <footer className="ec-loading-footer">
          <span>LEARN WITH DIRECTION</span>
          <span className="ec-loading-footer-rule"/>
          <span>BUILT FOR FOCUS</span>
        </footer>
      </div>
    </main>
  );
}
