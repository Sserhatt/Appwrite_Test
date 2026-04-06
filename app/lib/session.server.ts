import { createCookieSessionStorage } from "@remix-run/node";
import { getServerEnv } from "./env.server";

const { sessionSecret } = getServerEnv();

export const sessionStorage = createCookieSessionStorage({
  cookie: {
    name: "__todo_web_session",
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
    sameSite: "lax",
    secrets: [sessionSecret],
    secure: process.env.NODE_ENV === "production",
  },
});

export const { getSession, commitSession, destroySession } = sessionStorage;

