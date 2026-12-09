
import { NextResponse } from "next/server";
import { createHmac } from "node:crypto";
import { DEMO_USERS } from "@/lib/demoUsers";

const SESSION_DURATION = 8 * 60 * 60;

export async function POST(request) {
  try {
    // Step 1: Read the data sent by the login form
    const body = await request.json();

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const password =
      typeof body.password === "string"
        ? body.password
        : "";

    // Step 2: Check whether email and password were provided
    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required." },
        { status: 400 }
      );
    }

    // Step 3: Check the user against our demo accounts
    const user = DEMO_USERS.find(
      (item) =>
        item.email.toLowerCase() === email &&
        item.password === password
    );

    // Step 4: Reject incorrect credentials
    if (!user) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 }
      );
    }

    // Step 5: Check the session secret
    const secret = process.env.SESSION_SECRET;

    if (!secret) {
      return NextResponse.json(
        { message: "Server session configuration is missing." },
        { status: 500 }
      );
    }

    // Step 6: Create the session information
    const sessionData = {
      userId: user.id,
      role: user.role,
      expiresAt: Date.now() + SESSION_DURATION * 1000
    };

    // Convert the session data into a string
    const encodedData = Buffer
      .from(JSON.stringify(sessionData))
      .toString("base64url");

    // Sign the session data
    const signature = createHmac("sha256", secret)
      .update(encodedData)
      .digest("base64url");

    const sessionToken = `${encodedData}.${signature}`;

    // Step 7: Create the response
    const response = NextResponse.json({
      message: "Login successful!",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

    // Step 8: Store the session in an HTTP-only cookie
    response.cookies.set("demo_session", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_DURATION
    });

    return response;

  } catch (error) {
    console.error("Login API error:", error);

    return NextResponse.json(
      { message: "Unable to process login request." },
      { status: 400 }
    );
  }
}
