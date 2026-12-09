
import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(request) {
  try {
    // 1. Verify the logged-in user
    const user = await getSession();

    if (!user) {
      return NextResponse.json(
        { message: "Please log in first." },
        { status: 401 }
      );
    }

    // 2. Only managers can submit reviews
    if (user.role !== "manager") {
      return NextResponse.json(
        { message: "Only managers can submit reviews." },
        { status: 403 }
      );
    }

    // 3. Read review details from the frontend
    const body = await request.json();

    const {
      employeeId,
      month,
      outputQuality,
      attendance,
      teamwork,
      comment
    } = body;

    // 4. Validate employee ID
    if (
      typeof employeeId !== "string" ||
      !employeeId.trim()
    ) {
      return NextResponse.json(
        { message: "Valid employee ID is required." },
        { status: 400 }
      );
    }

    // 5. Validate review month
    if (
      typeof month !== "string" ||
      !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)
    ) {
      return NextResponse.json(
        { message: "Invalid review month." },
        { status: 400 }
      );
    }

    // 6. Validate all three scores
    const scores = [
      outputQuality,
      attendance,
      teamwork
    ];

    const validScores = scores.every(
      (score) =>
        Number.isInteger(score) &&
        score >= 1 &&
        score <= 5
    );

    if (!validScores) {
      return NextResponse.json(
        { message: "All scores must be between 1 and 5." },
        { status: 400 }
      );
    }

    // 7. Validate manager comment
    if (typeof comment !== "string") {
      return NextResponse.json(
        { message: "A manager comment is required." },
        { status: 400 }
      );
    }

    const cleanComment = comment.trim();

    if (
      cleanComment.length === 0 ||
      cleanComment.length > 1000
    ) {
      return NextResponse.json(
        {
          message: "Comment must contain 1 to 1000 characters."
        },
        { status: 400 }
      );
    }

    // 8. Verify that employee exists
    const { data: employee, error: employeeError } =
      await supabaseAdmin
        .from("employees")
        .select("id")
        .eq("id", employeeId)
        .maybeSingle();

    if (employeeError) {
      console.error(employeeError);

      return NextResponse.json(
        { message: "Unable to verify employee." },
        { status: 500 }
      );
    }

    if (!employee) {
      return NextResponse.json(
        { message: "Employee not found." },
        { status: 404 }
      );
    }

    // 9. Save the monthly review
    const { data: review, error: reviewError } =
      await supabaseAdmin
        .from("monthly_reviews")
        .insert({
          employee_id: employeeId,
          review_month: `${month}-01`,
          output_quality: outputQuality,
          attendance: attendance,
          teamwork: teamwork,
          comment: cleanComment
        })
        .select()
        .single();

    // 10. Handle duplicate monthly reviews
    if (reviewError) {
      if (reviewError.code === "23505") {
        return NextResponse.json(
          {
            message:
              "This employee has already been reviewed for this month."
          },
          { status: 409 }
        );
      }

      console.error("Review insertion error:", reviewError);

      return NextResponse.json(
        { message: "Unable to save performance review." },
        { status: 500 }
      );
    }

    // 11. Return successful response
    return NextResponse.json(
      {
        message: "Performance review saved successfully.",
        review
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Review API error:", error);

    return NextResponse.json(
      { message: "Something went wrong while submitting the review." },
      { status: 500 }
    );
  }
}
