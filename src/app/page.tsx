import { WorldClockBoard } from "@/components/world-clock-board";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-zinc-100 text-zinc-900 antialiased dark:from-zinc-950 dark:via-zinc-950 dark:to-black dark:text-zinc-50">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.25),_transparent_55%),radial-gradient(circle_at_bottom,_rgba(59,130,246,0.2),_transparent_60%)] dark:bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.12),_transparent_55%),radial-gradient(circle_at_bottom,_rgba(30,64,175,0.25),_transparent_60%)]" />
      <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-12 px-6 pb-16 pt-24 sm:px-10 lg:px-16">
        <header className="flex flex-col gap-6">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-sky-200/80 bg-white/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-sky-500 shadow-sm shadow-sky-200/30 backdrop-blur dark:border-sky-800/50 dark:bg-sky-950/40 dark:text-sky-300 dark:shadow-sky-900/30">
            Agentic world clock
          </span>
          <h1 className="text-4xl font-semibold leading-tight text-zinc-900 sm:text-5xl dark:text-white">
            Orchestrate time across teams, products, and platforms with live multi-zone visibility.
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
            Keep distributed teams aligned with an always-on world clock that plugs into calendars,
            docs, and messaging apps. Pin the locations that matter, promote a primary hub, then push
            updates to Google Calendar, Outlook, Slack, or any tool that supports ICS.
          </p>
        </header>

        <WorldClockBoard />

        <section className="grid gap-5 rounded-3xl border border-zinc-200/70 bg-white/80 p-6 shadow-inner shadow-zinc-900/5 backdrop-blur-sm dark:border-zinc-800/60 dark:bg-zinc-900/40 dark:shadow-black/20 lg:grid-cols-3">
          <div className="rounded-2xl border border-dashed border-sky-200/60 bg-sky-50/60 p-5 text-sm text-sky-900 dark:border-sky-800/60 dark:bg-sky-900/30 dark:text-sky-100">
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-widest text-sky-500">
              Embed anywhere
            </h3>
            <p>
              Export the world clock widget to Vercel Edge Config, apply it as an iframe in CMS pages,
              or ship it inside customer-facing portals with zero additional backend.
            </p>
          </div>
          <div className="rounded-2xl border border-dashed border-emerald-200/60 bg-emerald-50/60 p-5 text-sm text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-900/30 dark:text-emerald-100">
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-widest text-emerald-500">
              Automate handoffs
            </h3>
            <p>
              Pipe ICS data into Zapier or Linear Automations to trigger updates whenever schedules
              shift, keeping roadmap stakeholders synced without manual conversion.
            </p>
          </div>
          <div className="rounded-2xl border border-dashed border-violet-200/60 bg-violet-50/60 p-5 text-sm text-violet-900 dark:border-violet-800/60 dark:bg-violet-900/30 dark:text-violet-100">
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-widest text-violet-500">
              Developer ready
            </h3>
            <p>
              Ship the data powering this dashboard via REST, GraphQL, or web components—ideal for
              internal tools, partner integrations, or customer support consoles.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
