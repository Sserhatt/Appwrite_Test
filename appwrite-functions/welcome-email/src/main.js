import { Client, Messaging } from "node-appwrite";

export default async ({ req, res, log, error }) => {
  try {
    const endpoint = process.env.APPWRITE_FUNCTION_ENDPOINT || process.env.APPWRITE_ENDPOINT;
    const projectId = process.env.APPWRITE_FUNCTION_PROJECT_ID || process.env.APPWRITE_PROJECT_ID;
    const apiKey = process.env.APPWRITE_FUNCTION_API_KEY;
    const messageId = process.env.APPWRITE_WELCOME_EMAIL_ID;
    const fromName = process.env.APPWRITE_EMAIL_FROM_NAME || "Todo Web";
    const fromEmail = process.env.APPWRITE_EMAIL_FROM_ADDRESS || "hello@example.com";

    if (!endpoint || !projectId || !apiKey || !messageId) {
      throw new Error("Missing function environment variables for the welcome email.");
    }

    const payload = JSON.parse(req.body || "{}");
    const user = payload.user || payload;

    if (!user.email || !user.$id) {
      return res.json({ skipped: true, reason: "No Appwrite user payload available." });
    }

    const client = new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey);
    const messaging = new Messaging(client);

    await messaging.createEmail({
      messageId,
      subject: `Welcome to ${fromName}`,
      content: `Hi ${user.name || "there"}, your Todo Web workspace is ready.`,
      topics: [],
      users: [user.$id],
      draft: false,
      fromEmail,
      fromName,
    });

    log(`Welcome email queued for ${user.email}`);
    return res.json({ ok: true });
  } catch (caughtError) {
    error(caughtError.message || "Welcome email function failed.");
    return res.json({ ok: false, message: caughtError.message || "Function failed." }, 500);
  }
};

