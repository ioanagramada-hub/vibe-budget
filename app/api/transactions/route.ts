/**
 * API ROUTE: /api/transactions
 * GET  - Listă toate tranzacțiile userului
 * POST - Adaugă o tranzacție nouă
 */

import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const transactions = await db
      .select({
        id: schema.transactions.id,
        date: schema.transactions.date,
        description: schema.transactions.description,
        amount: schema.transactions.amount,
        currency: schema.transactions.currency,
        bankId: schema.transactions.bankId,
        categoryId: schema.transactions.categoryId,
        createdAt: schema.transactions.createdAt,
        bankName: schema.banks.name,
        bankColor: schema.banks.color,
        categoryName: schema.categories.name,
        categoryIcon: schema.categories.icon,
      })
      .from(schema.transactions)
      .leftJoin(schema.banks, eq(schema.transactions.bankId, schema.banks.id))
      .leftJoin(schema.categories, eq(schema.transactions.categoryId, schema.categories.id))
      .where(eq(schema.transactions.userId, user.id))
      .orderBy(desc(schema.transactions.date), desc(schema.transactions.createdAt));

    return NextResponse.json({ transactions });
  } catch (error) {
    console.error("[TRANSACTIONS_GET] Error:", error);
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
    const { date, description, amount, currency, bankId, categoryId } = body;

    if (!date || !description || description.trim() === "") {
      return NextResponse.json({ error: "Data și descrierea sunt obligatorii" }, { status: 400 });
    }
    if (amount === undefined || amount === null || isNaN(Number(amount))) {
      return NextResponse.json({ error: "Suma este obligatorie" }, { status: 400 });
    }

    const [transaction] = await db
      .insert(schema.transactions)
      .values({
        userId: user.id,
        date,
        description: description.trim(),
        amount: Number(amount),
        currency: currency || "RON",
        bankId: bankId || null,
        categoryId: categoryId || null,
      })
      .returning();

    return NextResponse.json({ transaction }, { status: 201 });
  } catch (error) {
    console.error("[TRANSACTIONS_POST] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
