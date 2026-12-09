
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
You are an employee performance feedback assistant.

Analyze the following actual monthly review records.

PERFORMANCE DATA:
${JSON.stringify(reviewHistory, null, 2)}

Your task:

1. Write a simple performance summary using the supplied data.
2. Identify strengths supported by scores or manager comments.
3. Identify areas where improvement may be useful.
4. Suggest three practical actions for the next review period.
5. Explain the performance trend only if enough monthly history exists.

IMPORTANT RULES:

- Scores range from 1 to 5.
- Do not invent scores, events or achievements.
- Do not change or reinterpret official scores.
- Do not make promotion, termination or hiring decisions.
- If only one or two monthly reviews exist, clearly state
  that there is insufficient history for a reliable trend.
- Separate facts from suggestions.
- Use supportive, respectful and simple English.
- Base every observation on the supplied review records.
- Do not assume that a low score proves misconduct or poor effort.

Format your response using these headings:

PERFORMANCE SUMMARY

STRENGTHS

AREAS TO IMPROVE

SUGGESTED ACTIONS

PERFORMANCE TREND
`;

    // 8. Connect to Gemini
    const ai = new GoogleGenAI({
      apiKey: apiKey
    });

    // 9. Generate the AI analysis
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: prompt
    });

    const insight = response.text;

    if (!insight || !insight.trim()) {
      throw new Error("Gemini returned an empty response.");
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

    return NextResponse.json(
      {
        message:
          "Unable to generate AI insights. Please try again."
      },
      { status: 502 }
    );

  }
}
