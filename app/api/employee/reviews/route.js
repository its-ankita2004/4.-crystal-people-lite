
import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET() {
  try {
    // 1. Verify the logged-in user
    const user = await getSession();

    if (!user) {
      return NextResponse.json(
        { message: "Please log in first." },
        { status: 401 }
      );
    }

    // 2. Only employees can access this API
    if (user.role !== "employee") {
      return NextResponse.json(
        { message: "Access denied. Employees only." },
        { status: 403 }
      );
    }

    // 3. Find the employee using their demo employee ID
    const { data: employee, error: employeeError } =
      await supabaseAdmin
        .from("employees")
        .select("id, employee_code, full_name, email")
        .eq("employee_code", user.id)
        .maybeSingle();

    if (employeeError) {
      console.error("Employee lookup error:", employeeError);

      return NextResponse.json(
        { message: "Unable to find employee record." },
        { status: 500 }
      );
    }

    if (!employee) {
      return NextResponse.json(
        { message: "Employee record not found." },
        { status: 404 }
      );
    }

    // 4. Retrieve only this employee's reviews
    const { data: reviews, error: reviewError } =
      await supabaseAdmin
        .from("monthly_reviews")
        .select(`
          id,
          review_month,
          output_quality,
          attendance,
          teamwork,
          comment,
          created_at
        `)
        .eq("employee_id", employee.id)
        .order("review_month", { ascending: false });

    if (reviewError) {
      console.error("Review retrieval error:", reviewError);

      return NextResponse.json(
        { message: "Unable to retrieve performance history." },
        { status: 500 }
      );
    }

    // 5. Return employee details and personal review history
    return NextResponse.json(
      {
        message: "Performance history retrieved successfully.",
        employee: {
          employeeCode: employee.employee_code,
          name: employee.full_name,
          email: employee.email
        },
        totalReviews: reviews.length,
        reviews: reviews
      },
      {
        headers: {
          "Cache-Control": "no-store"
        }
      }
    );

  } catch (error) {
    console.error("Employee reviews API error:", error);

    return NextResponse.json(
      { message: "Something went wrong." },
      { status: 500 }
    );
  }
}
