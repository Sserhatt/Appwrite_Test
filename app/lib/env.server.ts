const required = [
  "PUBLIC_APPWRITE_ENDPOINT",
  "PUBLIC_APPWRITE_PROJECT_ID",
  "APPWRITE_DATABASE_ID",
  "APPWRITE_TODOS_COLLECTION_ID",
] as const;

export function getServerEnv() {
  const missing = required.filter((key) => !process.env[key]);

  return {
    endpoint: process.env.PUBLIC_APPWRITE_ENDPOINT ?? "",
    projectId: process.env.PUBLIC_APPWRITE_PROJECT_ID ?? "",
    apiKey: process.env.APPWRITE_API_KEY ?? "",
    databaseId: process.env.APPWRITE_DATABASE_ID ?? "",
    todosCollectionId: process.env.APPWRITE_TODOS_COLLECTION_ID ?? "",
    sessionSecret: process.env.SESSION_SECRET ?? "replace-this-session-secret",
    missing,
  };
}

