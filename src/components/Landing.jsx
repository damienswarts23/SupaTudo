import Brand from "./Brand";
import "../landing.css";

const signIn = "/?auth=signin";

export default function Landing() {
  const publicRelease = import.meta.env.VITE_SUPABASE_ENVIRONMENT === "production";
  return (
    <div className="landing">
      <a className="landing-skip" href="#introduction">Skip to content</a>
      <header className="landing-header landing-width">
        <a className="landing-brand" href="/" aria-label="SupaTudo home"><Brand /></a>
        <nav aria-label="Main navigation">
          <a className="landing-nav-link" href="#plan">Plan</a>
          <a className="landing-nav-link" href="#focus">Focus</a>
          <a className="landing-nav-link" href="#reflect">Reflect</a>
          <a className="landing-signin" href={signIn}>Sign in</a>
        </nav>
      </header>

      <main id="introduction">
        <section className="landing-intro landing-width" aria-labelledby="landing-title">
          <h1 id="landing-title">A little progress<br />every day.</h1>
          <p className="landing-description">Plan your day. Find your focus.<br className="landing-mobile-break" /> Make time for yourself.</p>
          <a className="landing-cta" href={publicRelease ? "/?auth=register" : signIn}>{publicRelease ? "Create your workspace" : "Sign in to your workspace"}</a>
          <p className="landing-access">{publicRelease ? "Create an account or sign in." : "Currently open to existing accounts."}</p>
        </section>

        <figure className="landing-opening-photo landing-width">
          <img src="/images/notebook-1280.webp" srcSet="/images/notebook-640.webp 640w, /images/notebook-1280.webp 1280w, /images/notebook-1920.webp 1920w" sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1000px) calc(100vw - 64px), (max-width: 1352px) calc(100vw - 112px), 1240px" width="2560" height="1920" fetchPriority="high" alt="An open notebook and a pen in soft natural light." />
        </figure>

        <section className="landing-plan landing-width" id="plan" aria-labelledby="plan-title">
          <div className="landing-section-heading">
            <h2 id="plan-title">Plan.</h2>
            <p>Bring your tasks and lists together.<br />Choose what belongs to today.</p>
          </div>
          <figure className="landing-product landing-plan-image">
            <picture>
              <source media="(max-width: 700px)" srcSet="/images/product-plan-mobile.webp" width="390" height="1000" />
              <img src="/images/product-plan.webp" width="1200" height="980" loading="lazy" alt="SupaTudo’s actual Today workspace with fictional tasks: a morning walk, reading, and preparing a project outline." />
            </picture>
            <figcaption>The Today workspace. Fictional example tasks.</figcaption>
          </figure>
        </section>

        <section className="landing-focus" id="focus" aria-labelledby="focus-title">
          <div className="landing-focus-inner landing-width">
            <div className="landing-focus-copy">
              <h2 id="focus-title">Focus.</h2>
              <p>One task. A little uninterrupted time.<br />A clear place to begin.</p>
            </div>
            <figure className="landing-product landing-dialog-image">
              <img src="/images/product-focus.webp" width="450" height="492" loading="lazy" alt="The real SupaTudo focus-session dialog, ready for a 25-minute session on a fictional project outline." />
              <figcaption>A focus session, just as it appears in the app.</figcaption>
            </figure>
          </div>
        </section>

        <section className="landing-reflect landing-width" id="reflect" aria-labelledby="reflect-title">
          <figure className="landing-window-photo">
            <img src="/images/window-960.webp" srcSet="/images/window-480.webp 480w, /images/window-960.webp 960w" sizes="(max-width: 700px) calc(100vw - 40px), 45vw" width="3057" height="5434" loading="lazy" alt="A quiet desk beneath a bright window and sheer curtains." />
          </figure>
          <div className="landing-reflect-copy">
            <h2 id="reflect-title">Reflect.</h2>
            <p>Look back on your day.<br />Leave a few words for yourself.</p>
            <figure className="landing-product landing-reflection-image">
              <img src="/images/product-reflect.webp" width="450" height="530" loading="lazy" alt="SupaTudo’s actual daily-review dialog, with a fictional reflection about a walk and making time to read." />
              <figcaption>A daily review with a fictional example reflection.</figcaption>
            </figure>
          </div>
        </section>
      </main>

      <footer className="landing-footer landing-width">
        <a className="landing-brand" href="/" aria-label="SupaTudo home"><Brand /></a>
        <nav aria-label="Legal information">
          <a href="/privacy/">Privacy</a>
          <a href="/terms/">Terms</a>
          <a href="/licenses/">Licences</a>
        </nav>
        <p>© {new Date().getFullYear()} SupaTudo<br />Developed by <a href="https://damien-swarts.pages.dev/">Damien Swarts</a></p>
      </footer>
    </div>
  );
}
