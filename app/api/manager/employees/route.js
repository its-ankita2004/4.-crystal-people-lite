
import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET(request) {
  try {
    // 1. Verify the logged-in user
    const user = await getSession();

    if (!user) {
      return NextResponse.json(
        { message: "Please log in first." },
        { status: 401 }
      );
    }

    // 2. Only managers can access this API
    if (user.role !== "manager") {
      return NextResponse.json(
        { message: "Access denied. Managers only." },
        { status: 403 }
      );
    }

    // 3. Read the selected month from the URL
    const { searchParams } = new URL(request.url);

    const month =
      searchParams.get("month") ||
      new Date().toISOString().slice(0, 7);

    // 4. Validate the month format
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return NextResponse.json(
        { message: "Invalid month. Use YYYY-MM format." },
        { status: 400 }
      );
    }

    // Convert YYYY-MM into the first day of that month
    const reviewMonth = `${month}-01`;

    // 5. Retrieve employees from Supabase
    const { data: employees, error: employeeError } =
      await supabaseAdmin
        .from("employees")
        .select("id, employee_code, full_name, email")
        .order("employee_code", { ascending: true });

    if (employeeError) {
      console.error("Employee query error:", employeeError);

      return NextResponse.json(
        { message: "Unable to retrieve employees." },
        { status: 500 }
      );
    }

    // 6. Retrieve employees already reviewed this month
    const { data: reviews, error: reviewError } =
      await supabaseAdmin
        .from("monthly_reviews")
        .select("employee_id")
        .eq("review_month", reviewMonth);

    if (reviewError) {
      console.error("Review query error:", reviewError);

      return NextResponse.json(
        { message: "Unable to retrieve review status." },
        { status: 500 }
      );
    }

    // 7. Create a list of reviewed employee IDs
    const reviewedIds = new Set(
      reviews.map((review) => review.employee_id)
    );

    // 8. Add review status to every employee
    const result = employees.map((employee) => ({
      ...employee,
      reviewed: reviewedIds.has(employee.id)
    }));

    // 9. Return the employee list
    return NextResponse.json(
      {
        message: "Employees retrieved successfully.",
        month,
        totalEmployees: result.length,
        reviewedCount: reviewedIds.size,
        pendingCount: result.length - reviewedIds.size,
        employees: result
      },
      {
        headers: {
          "Cache-Control": "no-store"
        }
      }
    );

  } catch (error) {
    console.error("Manager employees API error:", error);

    return NextResponse.json(
      { message: "Something went wrong." },
      { status: 500 }
    );
  }
}
