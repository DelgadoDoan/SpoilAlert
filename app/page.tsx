// app/page.tsx
import React from "react";
import Link from "next/link";
import { cookies } from "next/headers"; // Import cookies to read the session
import { decrypt } from "@/lib/session"; // Import your session decryption tool
import { DashboardContainer } from "@/components/DashboardContainer";
import { FoodItem } from "@/components/TrackerTable";
import { db } from "@/db"; 
import { foodItems } from "@/db/schema"; 
import { asc, eq } from "drizzle-orm"; // Import eq for the where clause
import { signout } from "@/actions/auth";

// Pass userId into the data fetching function
async function fetchFoodTrackerFromDb(userId: number): Promise<FoodItem[]> {
  try {
    const rawFoodItems = await db
      .select()
      .from(foodItems)
      .where(eq(foodItems.userId, userId)) // Filter items by the logged-in user
      .orderBy(asc(foodItems.expiryDate));

    return rawFoodItems.map((item) => {
      const expiry = new Date(item.expiryDate);
      const today = new Date();
      
      today.setHours(0, 0, 0, 0);
      expiry.setHours(0, 0, 0, 0);

      const isExpired = expiry < today;
      
      const diffTime = expiry.getTime() - today.getTime();
      const diffDays = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

      const years = Math.floor(diffDays / 365);
      const months = Math.floor((diffDays % 365) / 30);
      const days = diffDays % 30;

      return {
        id: item.id.toString(),
        name: item.name,
        category: item.category,
        expiryDate: item.expiryDate,
        duration: { days, months, years },
        status: isExpired ? "EXPIRED" : "SAFE",
      };
    });
  } catch (error) {
    console.error("Failed to fetch food tracker items:", error);
    return [];
  }
}

export default async function DashboardPage() {
  // 1. Get the session cookie
  const cookieStore = await cookies();
  const cookie = cookieStore.get("session")?.value;
  
  // 2. Decrypt it to find the userId (matching your middleware logic)
  const session = cookie ? await decrypt(cookie) : null;
  const userId = session?.userId ? Number(session.userId) : null;

  // 3. Fallback or handle missing user session safely
  if (!userId) {
    return (
      <main className="min-h-screen w-full bg-[#EED1A9] flex flex-col items-center justify-center p-4">
        <p className="text-[#1A1A1A]">Please log in to view your items.</p>
      </main>
    );
  }

  // 4. Fetch items belonging strictly to this user
  const items = await fetchFoodTrackerFromDb(userId);

  return (
    <main className="min-h-screen w-full bg-[#EED1A9] flex flex-col items-center p-4 sm:p-8 relative">
      
      {/* Navigation Shortcuts Links */}
      <div className="absolute top-4 left-4">
        <Link 
          href="/categories" 
          title="View Categories"
          className="w-10 h-10 bg-[#9A5443] hover:bg-[#824334] rounded-xl border border-black/10 flex items-center justify-center text-white shadow-sm transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="8" y1="6" x2="21" y2="6"></line>
            <line x1="8" y1="12" x2="21" y2="12"></line>
            <line x1="8" y1="18" x2="21" y2="18"></line>
            <line x1="3" y1="6" x2="3.01" y2="6"></line>
            <line x1="3" y1="12" x2="3.01" y2="12"></line>
            <line x1="3" y1="18" x2="3.01" y2="18"></line>
          </svg>
        </Link>
      </div>

      {/* Logout Form */}
      <div className="absolute top-4 right-4">
        <form action={signout}>
          <button 
            type="submit"
            title="Logout"
            className="w-10 h-10 bg-[#9A5443] hover:bg-[#824334] rounded-xl border border-black/10 flex items-center justify-center text-white shadow-sm transition-colors cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </form>
      </div>

      <div className="w-full max-w-[480px] flex flex-col items-center pt-8 pb-12">
        <h1 className="text-center font-[family-name:var(--font-pixel)] text-lg sm:text-2xl text-[#1A1A1A] leading-relaxed mb-4 max-w-[320px]">
          Hi! Welcome to your Food Expiry Tracker.
        </h1>

        <div className="w-12 h-14 mb-8 select-none">
          <img
            src="/assets/cereal-box-icon.png"
            alt="Cereal Box Mini"
            className="w-full h-full object-contain"
            style={{ imageRendering: "pixelated" }}
          />
        </div>

        <DashboardContainer initialItems={items} />
      </div>
    </main>
  );
}