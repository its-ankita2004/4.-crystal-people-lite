
import { NextResponse } from "next/server";

import { GoogleGenAI } from "@google/genai";

import { getSession } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST() {
  try {

    // 1. Verify the logged-in employee
    const user = await getSession();

    if (!user) {
      return NextResponse.json(
        { message: "Please log in first." },
        { status: 401 }
      );
    }

    if (user.role !== "employee") {
      return NextResponse.json(
        { message: "Only employees can generate personal insights." },
        { status: 403 }
      );
    }

    // 2. Verify that the Gemini API key exists
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { message: "Gemini API key is not configured." },
        { status: 500 }
      );
    }

    // 3. Find the employee's database record
    const { data: employee, error: employeeError } =
      await supabaseAdmin
        .from("employees")
        .select("id")
        .eq("employee_code", user.id)
        .maybeSingle();

    if (employeeError) {
      console.error("Employee lookup error:", employeeError);

      return NextResponse.json(
        { message: "Unable to identify employee." },
        { status: 500 }
      );
    }

    if (!employee) {
      return NextResponse.json(
        { message: "Employee record not found." },
        { status: 404 }
      );
    }

    // 4. Retrieve only this employee's latest six reviews
    const { data: reviews, error: reviewError } =
      await supabaseAdmin
        .from("monthly_reviews")
        .select(`
          review_month,
          output_quality,
          attendance,
          teamwork,
          comment
        `)
        .eq("employee_id", employee.id)
        .order("review_month", { ascending: false })
        .limit(6);

    if (reviewError) {
      console.error("Review lookup error:", reviewError);

      return NextResponse.json(
        { message: "Unable to retrieve performance history." },
        { status: 500 }
      );
    }

    // 5. Check whether the employee has any reviews
    if (!reviews || reviews.length === 0) {
      return NextResponse.json(
        {
          message: "No performance reviews are available for AI analysis."
        },
        { status: 400 }
      );
    }

    // 6. Prepare review information for Gemini
    // Do not send employee name, email or other identifiers.
    const reviewHistory = reviews.map((review) => ({
      month: review.review_month,
      outputQuality: review.output_quality,
      attendance: review.attendance,
      teamwork: review.teamwork,
      managerComment: review.comment
    }));

    // Reviews are fetched newest first.
    // Reverse them so the AI can read them chronologically.
    reviewHistory.reverse();

    // 7. Create a clear AI instruction
    const prompt = `
You are an employee performance feedback assistant. Give concise, supportive guidance using only the supplied review records.

PERFORMANCE DATA:
${JSON.stringify(reviewHistory)}

Keep the entire response under 130 words. Use these Markdown headings, with compact bullet points and no blank lines between sections:
### Summary
One sentence.
### Strengths
Up to two short bullets supported by scores or comments.
### Improve
Up to two short, constructive bullets.
### Next actions
Exactly three practical actions, each one short bullet.
### Trend
One short sentence. If fewer than three reviews exist, say there is not enough history to identify a reliable trend.

Scores range from 1 to 5. Do not invent details, reinterpret official scores, infer poor effort or misconduct, or make hiring, promotion, or termination decisions. Clearly distinguish observations from suggestions.
`;

    // 8. Connect to Gemini
    const ai = new GoogleGenAI({
      apiKey: apiKey
    });

    // 9. Generate the AI analysis
    // Use a supported flash model and fall back if it is unavailable.
    const models = [
      "gemini-3.5-flash-lite",
      "gemini-3.5-flash"
    ];

    let insight = "";
    let lastProviderError = null;

    for (const model of models) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt
        });

        insight = response.text || "";

        if (insight.trim()) {
          break;
        }

        lastProviderError = new Error("Gemini returned an empty response.");
      } catch (error) {
        lastProviderError = error;
      }
    }

    if (!insight.trim()) {
      throw lastProviderError || new Error("Gemini returned an empty response.");
    }

    // 10. Return the generated insights
    return NextResponse.json(
      {
        message: "AI performance insights generated successfully.",
        reviewsAnalyzed: reviews.length,
        insight: insight
      },
      {
        headers: {
          "Cache-Control": "no-store"
        }
      }
    );

  } catch (error) {

    console.error("AI insight API error:", error);

    const providerStatus =
      error?.status ||
      error?.code ||
      error?.error?.code;

    let message = "Unable to generate AI insights. Please try again.";
    let status = 502;

    if (providerStatus === 429) {
      message =
        "The AI provider quota is temporarily unavailable. Please try again later.";
      status = 503;
    } else if (providerStatus === 503) {
      message =
        "The AI provider is temporarily busy. Please try again shortly.";
      status = 503;
    } else if (
      providerStatus === 401 ||
      providerStatus === 403
    ) {
      message =
        "The AI provider rejected the configured credentials.";
      status = 500;
    } else if (providerStatus === 404) {
      message =
        "The configured AI model is unavailable.";
      status = 502;
    }

    return NextResponse.json(
      {
        message
      },
      { status }
    );

  }
}
