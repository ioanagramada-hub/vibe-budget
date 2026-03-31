"use server";

/**
 * SERVER ACTION: CREATE PROFILE
 *
 * EXPLICAȚIE:
 * După ce Supabase Auth creează userul în auth.users,
 * trebuie să creăm și un profil în tabela noastră public.users.
 *
 * DE CE SERVER ACTION?
 * - Rulează pe server (acces sigur la baza de date)
 * - Nu expune credențialele DB în browser
 * - Poate fi apelat direct din Client Components
 */

import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema";

interface CreateProfileData {
  id: string;
  email: string;
  name: string;
}

export async function createProfile({ id, email, name }: CreateProfileData) {
  try {
    // Inserăm userul în tabela public.users
    await db.insert(schema.users).values({
      id,
      email,
      name,
      nativeCurrency: "RON",
    });

    return { success: true };
  } catch (error) {
    console.error("[CREATE_PROFILE] Error:", error);
    return { success: false, error: "Nu am putut crea profilul" };
  }
}
