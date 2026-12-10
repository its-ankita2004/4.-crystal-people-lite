
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const response = NextResponse.json({
      message: "Logged out successfully."
    });

    // Clear the existing session cookie
    response.cookies.set("demo_session", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
      expires: new Date(0)
    });

    return response;

  } catch (error) {
    console.error("Logout API error:", error);

    return NextResponse.json(
      { message: "Unable to log out." },
      { status: 500 }
    );
  }
}
