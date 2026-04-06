import type { ActionFunctionArgs, LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { redirect } from "@remix-run/node";
import { getUserFromRequest } from "~/lib/appwrite.server";

export const meta: MetaFunction = () => [{ title: "Sign up | Todo Web" }];

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await getUserFromRequest(request);

  if (user) {
    throw redirect("/welcome");
  }

  throw redirect("/");
}

export async function action({ request }: ActionFunctionArgs) {
  const _request = request;
  throw redirect("/");
}
