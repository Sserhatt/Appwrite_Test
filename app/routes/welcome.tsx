import type { LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { json } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { WelcomePanel } from "~/components/WelcomePanel";
import { requireUser } from "~/lib/appwrite.server";

export const meta: MetaFunction = () => [{ title: "Welcome | Todo Web" }];

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await requireUser(request);

  return json({
    email: user.email,
    name: user.name,
  });
}

export default function WelcomeRoute() {
  const data = useLoaderData<typeof loader>();
  const displayName = data.name?.trim() || data.email;

  return <WelcomePanel name={displayName} />;
}
