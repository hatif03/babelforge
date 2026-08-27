const FEATURES = [
  {
    title: "Prompt to preview",
    body: "Describe the app. Watch it scaffold, install, and boot a live Expo dev server — no manual setup.",
  },
  {
    title: "Any language, real RTL",
    body: "Name the languages in your prompt. Locale files and mirrored layout generate automatically — Arabic, Hebrew, Urdu included.",
  },
  {
    title: "Nothing ships unreviewed",
    body: "Git push, a build, a store submission — every one of them pauses for your explicit approval first.",
  },
  {
    title: "Qodo-reviewed by construction",
    body: "Every generated pull request passes through Qodo before it's called done.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <span className="text-sm font-semibold tracking-wide text-white">
          Babelforge
        </span>
        <a
          href="https://github.com"
          className="text-sm text-white/60 transition hover:text-white"
        >
          GitHub
        </a>
      </nav>

      <main className="mx-auto flex max-w-3xl flex-col items-center px-6 pb-32 pt-20 text-center sm:pt-32">
        <p className="mb-6 text-xs font-medium uppercase tracking-[0.2em] text-white/40">
          Any language, prompt to published
        </p>
        <h1 className="text-4xl font-semibold leading-tight tracking-tight text-white sm:text-6xl">
          Describe your app.
          <br />
          Ship it, in any language.
        </h1>
        <p className="mt-6 max-w-xl text-balance text-lg text-white/60">
          Babelforge turns a plain-language prompt into a running React
          Native app — live preview, real RTL support, and a human approval
          gate before anything irreversible happens.
        </p>

        <div className="mt-10 w-full rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left shadow-2xl backdrop-blur">
          <p className="px-2 py-3 text-white/30">
            Build a bilingual coffee loyalty app — Arabic-first with full
            RTL, English onboarding, and a rewards wallet.
          </p>
          <div className="flex items-center justify-between border-t border-white/10 px-2 pt-3">
            <span className="text-xs text-white/30">Powered by TrueForge</span>
            <span className="rounded-full bg-white px-4 py-1.5 text-xs font-medium text-black">
              Build
            </span>
          </div>
        </div>
      </main>

      <section className="mx-auto max-w-5xl px-6 pb-32">
        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-[#0b0b0d] p-8">
              <h3 className="text-base font-semibold text-white">
                {f.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/50">
                {f.body}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
