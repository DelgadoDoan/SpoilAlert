// actions/food.ts
"use server";

import { cookies } from "next/headers";
import { decrypt } from "@/lib/session";
import { db } from "@/db";
import { foodItems } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

interface AddFoodInput {
  name: string;
  category: string;
  expiryDate: string;
}

export async function addFoodItem(data: AddFoodInput) {
  try {
    // 1. Grab the session securely from the server side
    const cookieStore = await cookies();
    const cookie = cookieStore.get("session")?.value;
    const session = cookie ? await decrypt(cookie) : null;
    const userId = session?.userId ? Number(session.userId) : null;

    if (!userId) {
      return { success: false, error: "Unauthorized" };
    }

    // 2. Insert the item with the authenticated userId
    await db.insert(foodItems).values({
      name: data.name,
      category: data.category,
      expiryDate: data.expiryDate,
      userId: userId, // Dynamically uses 2 (or whoever is logged in!)
    });

    // 3. Purge the cache so the dashboard immediately shows the new item
    revalidatePath("/");
    revalidatePath("/categories");

    return { success: true };
  } catch (error) {
    console.error("Failed to add food item:", error);
    return { success: false };
  }
}

// Action to remove a record from the food_items table
export async function removeFoodItem(id: number) {
  try {
    await db.delete(foodItems).where(eq(foodItems.id, id));
    
    // Refresh the view data immediately
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Drizzle deletion error:", error);
    return { success: false, error: "Failed to delete food item record." };
  }
}