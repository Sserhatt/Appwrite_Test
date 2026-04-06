import { Form, Link } from "@remix-run/react";

type WelcomePanelProps = {
  name: string;
};

export function WelcomePanel({ name }: WelcomePanelProps) {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl items-center px-6 py-16">
      <section className="panel w-full p-8 md:p-12">
        <p className="text-sm uppercase tracking-[0.28em] text-ocean">Welcome</p>
        <h1 className="mt-4 font-serif text-5xl leading-none text-ink md:text-7xl">Hey {name} welcome</h1>
        <p className="mt-4 max-w-2xl text-lg text-ink/70">
          You are signed in now, and this DOM is shown immediately after login.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link className="button-secondary" to="/welcome">
            Open welcome page
          </Link>
          <Form action="/logout" method="post">
            <button className="button-primary" type="submit">
              Log out
            </button>
          </Form>
        </div>
      </section>
    </main>
  );
}
