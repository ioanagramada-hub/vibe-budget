/**
 * API ROUTE: GET /api/reports/stats
 *
 * EXPLICAȚIE:
 * Returnează statisticile financiare pentru dashboard:
 * - Total sold (toate tranzacțiile)
 * - Venituri luna curentă (tranzacții pozitive)
 * - Cheltuieli luna curentă (tranzacții negative)
 */

import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema";
import { eq, and, gte, lte } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    // 1. Autentificare
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Calculăm intervalul lunii curente
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
      .toISOString()
      .split("T")[0]; // YYYY-MM-DD
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
      .toISOString()
      .split("T")[0]; // YYYY-MM-DD

    // 3. Toate tranzacțiile userului (pentru total balance)
    const allTransactions = await db
      .select({ amount: schema.transactions.amount })
      .from(schema.transactions)
      .where(eq(schema.transactions.userId, user.id));

    // 4. Tranzacțiile din luna curentă
    const monthTransactions = await db
      .select({ amount: schema.transactions.amount })
      .from(schema.transactions)
      .where(
        and(
          eq(schema.transactions.userId, user.id),
          gte(schema.transactions.date, firstDay),
          lte(schema.transactions.date, lastDay)
        )
      );

    // 5. Calculăm statisticile
    const totalBalance = allTransactions.reduce(
      (sum, t) => sum + Number(t.amount),
      0
    );

    const monthIncome = monthTransactions
      .filter((t) => Number(t.amount) > 0)
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const monthExpenses = monthTransactions
      .filter((t) => Number(t.amount) < 0)
      .reduce((sum, t) => sum + Math.abs(Number(t.amount)), 0);

    // 6. Răspuns
    return NextResponse.json({
      totalBalance,
      monthIncome,
      monthExpenses,
    });
  } catch (error) {
    console.error("[REPORTS_STATS] Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
