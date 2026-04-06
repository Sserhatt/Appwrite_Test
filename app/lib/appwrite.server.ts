import { redirect } from "@remix-run/node";
import {
  Account,
  Client,
  Databases,
  ID,
  Permission,
  Query,
  Role,
  Users,
} from "node-appwrite";
import { getServerEnv } from "./env.server";
import { commitSession, destroySession, getSession } from "./session.server";
import type { PaginationMeta, TodoDocument, TodoNode } from "./types";

const PAGE_SIZE = 5;

function createSessionlessClient() {
  const env = getServerEnv();
  const client = new Client().setEndpoint(env.endpoint).setProject(env.projectId);

  return { client, env };
}

function createAdminClient() {
  const env = getServerEnv();

  if (!env.apiKey) {
    throw new Error("APPWRITE_API_KEY is required for database operations.");
  }

  const client = new Client()
    .setEndpoint(env.endpoint)
    .setProject(env.projectId)
    .setKey(env.apiKey);

  return { client, env };
}

function mapSessionUser(session: Awaited<ReturnType<typeof getSession>>) {
  const userId = session.get("userId");
  const email = session.get("userEmail");
  const name = session.get("userName");

  if (!userId || !email) {
    return null;
  }

  return {
    $id: userId,
    email,
    name: name ?? "",
  };
}

export async function getUserFromRequest(request: Request) {
  const session = await getSession(request.headers.get("Cookie"));
  const cachedUser = mapSessionUser(session);

  if (cachedUser) {
    return cachedUser;
  }

  return null;
}

export async function requireUser(request: Request) {
  const user = await getUserFromRequest(request);

  if (!user) {
    throw redirect("/signin");
  }

  return user;
}

export async function createAccount(name: string, email: string, password: string) {
  const { client } = createSessionlessClient();
  const account = new Account(client);

  await account.create({
    userId: ID.unique(),
    name,
    email,
    password,
  });
}

export async function createLoginSession(email: string, password: string) {
  const { client } = createSessionlessClient();
  const account = new Account(client);

  return account.createEmailPasswordSession({ email, password });
}

export async function getUserById(userId: string) {
  const { client } = createAdminClient();
  const users = new Users(client);
  return users.get(userId);
}

export async function commitUserSession(
  request: Request,
  sessionSecret: string,
  user: { id: string; email: string; name?: string | null },
) {
  const session = await getSession(request.headers.get("Cookie"));
  session.set("sessionSecret", sessionSecret);
  session.set("userId", user.id);
  session.set("userEmail", user.email);
  session.set("userName", user.name ?? "");

  return commitSession(session);
}

export async function clearUserSession(request: Request) {
  const session = await getSession(request.headers.get("Cookie"));
  return destroySession(session);
}

function mapDocument(document: Record<string, unknown>): TodoDocument {
  return {
    id: String(document.$id),
    title: String(document.title),
    completed: Boolean(document.completed),
    parentId: String(document.parentId ?? ""),
    ownerId: String(document.ownerId),
    $createdAt: String(document.$createdAt),
    $updatedAt: String(document.$updatedAt),
  };
}

function buildTodoTree(documents: TodoDocument[]) {
  const byId = new Map<string, TodoNode>();
  const roots: TodoNode[] = [];

  for (const document of documents) {
    byId.set(document.id, { ...document, children: [] });
  }

  for (const todo of byId.values()) {
    if (todo.parentId && byId.has(todo.parentId)) {
      byId.get(todo.parentId)?.children.push(todo);
    } else {
      roots.push(todo);
    }
  }

  const sortTree = (nodes: TodoNode[]) => {
    nodes.sort((a, b) => Number(new Date(b.$createdAt)) - Number(new Date(a.$createdAt)));
    nodes.forEach((node) => sortTree(node.children));
  };

  sortTree(roots);
  return roots;
}

function collectDescendantIds(targetId: string, documents: TodoDocument[]) {
  const lookup = new Map<string, string[]>();

  for (const document of documents) {
    if (!lookup.has(document.parentId)) {
      lookup.set(document.parentId, []);
    }

    lookup.get(document.parentId)?.push(document.id);
  }

  const ids = [targetId];
  const queue = [targetId];

  while (queue.length) {
    const current = queue.shift();

    if (!current) {
      continue;
    }

    const children = lookup.get(current) ?? [];

    for (const childId of children) {
      ids.push(childId);
      queue.push(childId);
    }
  }

  return ids;
}

export async function listTodosForUser(ownerId: string, page: number): Promise<{
  items: TodoNode[];
  pagination: PaginationMeta;
}> {
  const { client, env } = createAdminClient();
  const databases = new Databases(client);
  const response = await databases.listDocuments(env.databaseId, env.todosCollectionId, [
    Query.equal("ownerId", [ownerId]),
    Query.limit(500),
  ]);

  const allTodos = response.documents.map((document) => mapDocument(document));
  const rootItems = buildTodoTree(allTodos);
  const totalItems = rootItems.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;

  return {
    items: rootItems.slice(start, start + PAGE_SIZE),
    pagination: {
      currentPage,
      pageSize: PAGE_SIZE,
      totalItems,
      totalPages,
    },
  };
}

export async function createTodo({
  ownerId,
  title,
  parentId,
}: {
  ownerId: string;
  title: string;
  parentId?: string;
}) {
  const { client, env } = createAdminClient();
  const databases = new Databases(client);
  const response = await databases.createDocument(env.databaseId, env.todosCollectionId, ID.unique(), {
    title,
    completed: false,
    ownerId,
    parentId: parentId ?? "",
  }, [
    Permission.read(Role.user(ownerId)),
    Permission.update(Role.user(ownerId)),
    Permission.delete(Role.user(ownerId)),
  ]);

  return mapDocument(response);
}

export async function toggleTodo({
  ownerId,
  todoId,
  completed,
}: {
  ownerId: string;
  todoId: string;
  completed: boolean;
}) {
  const { client, env } = createAdminClient();
  const databases = new Databases(client);
  const document = mapDocument(
    await databases.getDocument(env.databaseId, env.todosCollectionId, todoId),
  );

  if (document.ownerId !== ownerId) {
    throw new Response("Forbidden", { status: 403 });
  }

  return databases.updateDocument(env.databaseId, env.todosCollectionId, todoId, { completed });
}

export async function deleteTodoBranch({
  ownerId,
  todoId,
}: {
  ownerId: string;
  todoId: string;
}) {
  const { client, env } = createAdminClient();
  const databases = new Databases(client);
  const response = await databases.listDocuments(env.databaseId, env.todosCollectionId, [
    Query.equal("ownerId", [ownerId]),
    Query.limit(500),
  ]);

  const allTodos = response.documents.map((document) => mapDocument(document));
  const ids = collectDescendantIds(todoId, allTodos);

  await Promise.all(
    ids.map((id) => databases.deleteDocument(env.databaseId, env.todosCollectionId, id)),
  );
}
