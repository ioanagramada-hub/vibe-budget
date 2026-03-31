/**
 * DASHBOARD PAGE - Server Component
 *
 * EXPLICAȚIE:
 * Wrapper server-side pentru dashboard.
 * Middleware-ul deja verifică autentificarea și redirecționează
 * utilizatorii neautentificați la /login.
 */

import DashboardClient from "./dashboard-client";

export default function DashboardPage() {
  return <DashboardClient />;
}
