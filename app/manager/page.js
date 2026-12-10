
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth";
import ManagerDashboard from "./ManagerDashboard";
import LoadingIndicator from "../LoadingIndicator";

export default function ManagerPage() {

  return (
    <Suspense
      fallback={
        <LoadingIndicator
          label="Loading manager dashboard..."
          className="loading-indicator-page"
        />
      }
    >
      <ManagerContent />
    </Suspense>
  );

}

async function ManagerContent() {

  const user = await getSession();

  if (!user) {
    redirect("/");
  }

  if (user.role !== "manager") {
    redirect("/employee");
  }

  return <ManagerDashboard user={user} />;

}
