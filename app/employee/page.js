
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth";
import EmployeeDashboard from "./EmployeeDashboard";
import LoadingIndicator from "../LoadingIndicator";

export default function EmployeePage() {

  return (
    <Suspense
      fallback={
        <LoadingIndicator
          label="Loading employee dashboard..."
          className="loading-indicator-page"
        />
      }
    >
      <EmployeeContent />
    </Suspense>
  );

}

async function EmployeeContent() {

  const user = await getSession();

  // Require a valid login
  if (!user) {
    redirect("/");
  }

  // Only employees can access this dashboard
  if (user.role !== "employee") {
    redirect("/manager");
  }

  return <EmployeeDashboard />;

}
