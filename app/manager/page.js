
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth";
import ManagerDashboard from "./ManagerDashboard";

export default function ManagerPage() {

  return (
    <Suspense fallback={<p>Loading manager dashboard...</p>}>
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
