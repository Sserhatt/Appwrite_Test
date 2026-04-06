import { Form, Link } from "@remix-run/react";

type AuthFormProps = {
  error?: string;
  email?: string;
  name?: string;
  mode: "signup" | "login";
  successMessage?: string;
};

export function AuthForm({ error, email = "", name = "", mode, successMessage }: AuthFormProps) {
  const isSignup = mode === "signup";
  const title = isSignup
    ? "Create your account."
    : "Sign in, welcome back.";
  const subtitle = isSignup
    ? "Open app from the main page, create your account, then switch to sign in."
    
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl items-center px-6 py-16">
      <section className="grid w-full gap-6 lg:grid-cols-[1fr_0.9fr]">
        <div className="space-y-5">
          <p className="text-sm uppercase tracking-[0.28em] text-ocean">Appwrite Auth</p>
          <h1 className="font-serif text-5xl leading-none text-ink md:text-7xl">{title}</h1>
          <p className="max-w-xl text-lg text-ink/70">{subtitle}</p>
          <div className="flex flex-wrap gap-3">
            <Link className="button-secondary" to={isSignup ? "/signin" : "/"}>
              {isSignup ? "Turn to sign in" : "Back to create account"}
            </Link>
          </div>
        </div>

        <div className="panel p-8">
          <div className="mb-6 flex gap-3">
            <Link
              className={
                isSignup
                  ? "rounded-full bg-ink px-4 py-2 text-sm text-white"
                  : "rounded-full bg-mist px-4 py-2 text-sm text-ink/60"
              }
              to="/"
            >
              Create account
            </Link>
            <Link
              className={
                mode === "login"
                  ? "rounded-full bg-ink px-4 py-2 text-sm text-white"
                  : "rounded-full bg-mist px-4 py-2 text-sm text-ink/60"
              }
              to="/signin"
            >
              Sign in
            </Link>
          </div>
          {successMessage ? (
            <div className="space-y-4">
              <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                {successMessage}
              </p>
              <Link className="button-primary w-full" to="/signin">
                Turn to sign in
              </Link>
            </div>
          ) : (
            <Form className="space-y-4" method="post">
              {isSignup ? (
                <div className="grid gap-2">
                  <label className="text-sm font-medium" htmlFor="name">
                    Name
                  </label>
                  <input
                    className="field"
                    defaultValue={name}
                    id="name"
                    name="name"
                    placeholder="Your name"
                    required
                    type="text"
                  />
                </div>
              ) : null}
              <div className="grid gap-2">
                <label className="text-sm font-medium" htmlFor="email">
                  Email
                </label>
                <input
                  className="field"
                  defaultValue={email}
                  id="email"
                  name="email"
                  placeholder="you@example.com"
                  required
                  type="email"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium" htmlFor="password">
                  Password
                </label>
                <input
                  className="field"
                  id="password"
                  minLength={8}
                  name="password"
                  placeholder="At least 8 characters"
                  required
                  type="password"
                />
              </div>
              <input name="mode" type="hidden" value={mode} />
              <button className="button-primary w-full" type="submit">
                {isSignup ? "Create account" : "Sign in"}
              </button>
              {error ? (
                <p className="rounded-2xl border border-coral/20 bg-coral/10 px-4 py-3 text-sm text-coral">{error}</p>
              ) : null}
            </Form>
          )}
        </div>
      </section>
    </main>
  );
}
