import "server-only";

import { cookies } from "next/headers";
import { io } from "next/cache";

import {
  createHmac,
  timingSafeEqual
} from "node:crypto";

import { DEMO_USERS } from "@/lib/demoUsers";

export async function getSession() {
  try {
    // Read the session cookie from the browser request
    const cookieStore = await cookies();

    const token = cookieStore.get("demo_session")?.value;

    if (!token) {
      return null;
    }

    // Separate the session data and its signature
    const parts = token.split(".");

    if (parts.length !== 2) {
      return null;
    }

    const [encodedData, providedSignature] = parts;

    // Get the secret stored on the server
    const secret = process.env.SESSION_SECRET;

    if (!secret) {
      return null;
    }

    // Generate the expected signature
    const expectedSignature = createHmac("sha256", secret)
      .update(encodedData)
      .digest();

    const actualSignature = Buffer.from(
      providedSignature,
      "base64url"
    );

    // Verify that the session was not modified
    if (
      actualSignature.length !== expectedSignature.length ||
      !timingSafeEqual(actualSignature, expectedSignature)
    ) {
      return null;
    }

    // Decode the session information
    const sessionData = JSON.parse(
      Buffer.from(encodedData, "base64url").toString("utf8")
    );

 // Tell Next.js to evaluate the current time at request time
await io();

// Get the current time
const currentTime = Date.now();

// Validate the session information and expiry
if (
  !sessionData ||
  typeof sessionData.userId !== "string" ||
  !["manager", "employee"].includes(sessionData.role) ||
  typeof sessionData.expiresAt !== "number" ||
  !Number.isFinite(sessionData.expiresAt) ||
  sessionData.expiresAt <= currentTime
) {
  return null;
}

    // Confirm that the user exists in our demo accounts
    const user = DEMO_USERS.find(
      (item) =>
        item.id === sessionData.userId &&
        item.role === sessionData.role
    );

    if (!user) {
      return null;
    }

    // Return only safe user information
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

  } catch (error) {
    console.error("Session verification failed:", error);
    return null;
  }
}
