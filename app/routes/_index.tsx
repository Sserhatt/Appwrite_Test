import type { ActionFunctionArgs, LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { json, redirect } from "@remix-run/node";
import { useActionData } from "@remix-run/react";
import { AuthForm } from "~/components/AuthForm";
import { createAccount, getUserFromRequest } from "~/lib/appwrite.server";
import { authSchema } from "~/lib/validation";

export const meta: MetaFunction = () => {
  return [
    { title: "Create Account | Todo Web" },
    {
      name: "description",
      content: "Create an account from the main page, then continue to sign in.",
    },
  ];
};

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
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    mode: "signup",
  });

  if (!parsed.success) {
    return json(
      {
        error: parsed.error.issues[0]?.message ?? "Please review the form.",
        values: {
          name: String(formData.get("name") ?? ""),
          email: String(formData.get("email") ?? ""),
        },
      },
      { status: 400 },
    );
  }

  try {
    await createAccount(parsed.data.name ?? "", parsed.data.email, parsed.data.password);

    return json({
      error: null,
      successMessage: "Congrats, your account has been created.",
      values: {
        name: parsed.data.name,
        email: parsed.data.email,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Authentication failed.";

    return json(
      {
        error: message,
        values: {
          name: parsed.data.name,
          email: parsed.data.email,
        },
      },
      { status: 400 },
    );
  }
}

export default function IndexRoute() {
  const actionData = useActionData<typeof action>();
  const successMessage = actionData && "successMessage" in actionData ? actionData.successMessage : undefined;

  return (
    <AuthForm
      email={actionData?.values?.email}
      error={actionData?.error ?? undefined}
      mode="signup"
      name={actionData?.values?.name}
      successMessage={successMessage}
    />
  );
}
