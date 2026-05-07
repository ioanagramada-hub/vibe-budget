/**
 * API ROUTE: /api/currencies
 * GET  - Listă toate valutele userului
 * POST - Adaugă o valută nouă
 */

import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema";
import { eq, and, asc } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const currencies = await db
      .select()
      .from(schema.currencies)
      .where(eq(schema.currencies.userId, user.id))
      .orderBy(asc(schema.currencies.code));

    return NextResponse.json({ currencies });
  } catch (error) {
    console.error("[CURRENCIES_GET] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { code, name, symbol } = body;

    if (!code || !name || !symbol) {
      return NextResponse.json({ error: "Codul, numele și simbolul sunt obligatorii" }, { status: 400 });
    }

    // Verificăm dacă valuta există deja
    const existing = await db
      .select()
      .from(schema.currencies)
      .where(and(eq(schema.currencies.userId, user.id), eq(schema.currencies.code, code.toUpperCase())))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json({ error: "Această valută există deja" }, { status: 409 });
    }

    const [currency] = await db
      .insert(schema.currencies)
      .values({
        userId: user.id,
        code: code.toUpperCase(),
        name: name.trim(),
        symbol: symbol.trim(),
      })
      .returning();

    return NextResponse.json({ currency }, { status: 201 });
  } catch (error) {
    console.error("[CURRENCIES_POST] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
