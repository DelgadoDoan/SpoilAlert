// app/categories/page.tsx
import React from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { decrypt } from "@/lib/session";
import { CategoryAccordion } from "@/components/CategoryAccordion";
import { db } from "@/db"; 
import { foodItems } from "@/db/schema"; 
import { asc, eq } from "drizzle-orm";
import { signout } from "@/actions/auth";

interface CategoryFoodItem {
  id: string;
  name: string;
  expiryDate: string;
  duration: {
    days: number;
    months: number;
    years: number;
  };
  status: "EXPIRED" | "SAFE";
}

interface CategoryGroup {
  categoryName: string;
  items: CategoryFoodItem[];
}

async function getCategoriesData(userId: number): Promise<CategoryGroup[]> {
  try {
    const rawItems = await db
      .select()
      .from(foodItems)
      .where(eq(foodItems.userId, userId))
      .orderBy(asc(foodItems.expiryDate));

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const mappedItems: (CategoryFoodItem & { category: string })[] = rawItems.map((item) => {
      const expiry = new Date(item.expiryDate);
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

    const categoriesMap: Record<string, CategoryFoodItem[]> = {};

    mappedItems.forEach(({ category, ...item }) => {
      const catName = category.trim() || "Uncategorized";
      if (!categoriesMap[catName]) {
        categoriesMap[catName] = [];
      }
      categoriesMap[catName].push(item);
    });

    return Object.keys(categoriesMap)
      .sort()
      .map((catName) => ({
        categoryName: catName,
        items: categoriesMap[catName],
      }));

  } catch (error) {
    console.error("Failed to load category data from Drizzle:", error);
    return [];
  }
}

export default async function CategoriesPage() {
  const cookieStore = await cookies();
  const cookie = cookieStore.get("session")?.value;
  
  const session = cookie ? await decrypt(cookie) : null;
  const userId = session?.userId ? Number(session.userId) : null;

  if (!userId) {
    return (
      <main className="min-h-screen w-full bg-[#EED1A9] flex flex-col items-center justify-center p-4">
        <p className="text-[#1A1A1A]">Please log in to view your categories.</p>
      </main>
    );
  }

  const data = await getCategoriesData(userId);

  return (
    <main className="min-h-screen w-full bg-[#EED1A9] flex flex-col items-center p-4 sm:p-8 relative">
      <div className="absolute top-4 left-4">
        <Link 
          href="/" 
          title="Back to Home"
          className="w-10 h-10 bg-[#9A5443] hover:bg-[#824334] rounded-xl border border-black/10 flex items-center justify-center text-white shadow-sm transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        </Link>
      </div>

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

      <div className="w-full max-w-[420px] flex flex-col pt-8 pb-12">
        <h1 className="text-center font-[family-name:var(--font-pixel)] text-xl sm:text-2xl text-[#1A1A1A] font-bold mb-6 tracking-wide select-none">
          Categories
        </h1>

        <div className="w-full">
          {/* Added dynamic conditional check for records */}
          {data.length === 0 ? (
            <div className="w-full bg-[#FFF5E9] border-2 border-[#9A5443] rounded-2xl p-8 text-center shadow-sm">
              <p className="font-[family-name:var(--font-pixel)] text-sm text-[#9A5443] mb-2">
                No active categories
              </p>
              <p className="text-xs text-[#1A1A1A]/70">
                Categorized groupings will appear here automatically once you track new food items.
              </p>
            </div>
          ) : (
            <CategoryAccordion categories={data} />
          )}
        </div>
      </div>
    </main>
  );
}