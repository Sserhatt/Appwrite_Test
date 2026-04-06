import type { ActionFunctionArgs, LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { json, redirect } from "@remix-run/node";
import { useActionData } from "@remix-run/react";
import { AuthForm } from "~/components/AuthForm";
import { WelcomePanel } from "~/components/WelcomePanel";
import {
  commitUserSession,
  createLoginSession,
  getUserFromRequest,
  getUserById,
} from "~/lib/appwrite.server";
import { authSchema } from "~/lib/validation";

export const meta: MetaFunction = () => [{ title: "Sign in | Todo Web" }];

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await getUserFromRequest(request);

  if (user) {
    throw redirect("/welcome");
  }

  return json({});
}

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const parsed = authSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    mode: formData.get("mode"),
  });

  if (!parsed.success) {
    return json(
      {
        error: parsed.error.issues[0]?.message ?? "Please review the form.",
        values: {
          email: String(formData.get("email") ?? ""),
        },
      },
      { status: 400 },
    );
  }

  try {
    const session = await createLoginSession(parsed.data.email, parsed.data.password);
    const user = await getUserById(session.userId);

    return json(
      {
        error: null,
        success: true,
        user: {
          email: user.email,
          name: user.name,
        },
      },
      {
        headers: {
          "Set-Cookie": await commitUserSession(request, session.secret, {
            id: user.$id,
            email: user.email,
            name: user.name,
          }),
        },
      },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Authentication failed.";

    return json(
      {
        error: message,
        values: {
          email: parsed.data.email,
          mode: parsed.data.mode,
        },
      },
      { status: 400 },
    );
  }
}

export default function SigninRoute() {
  const actionData = useActionData<typeof action>();
  const signedInName =
    actionData && "success" in actionData && actionData.success
      ? actionData.user.name?.trim() || actionData.user.email
      : null;
  const emailValue = actionData && "values" in actionData ? actionData.values.email : undefined;

  if (signedInName) {
    return <WelcomePanel name={signedInName} />;
  }

  return <AuthForm email={emailValue} error={actionData?.error ?? undefined} mode="login" />;
}
