"use client";

import React, { useState } from "react";
import { CategoryTable, CategoryFoodItem } from "./CategoryTable";

interface CategoryGroup {
  categoryName: string;
  items: CategoryFoodItem[];
}

interface CategoryAccordionProps {
  categories: CategoryGroup[];
}

export const CategoryAccordion: React.FC<CategoryAccordionProps> = ({ categories }) => {
  const [openCategory, setOpenCategory] = useState<string | null>("Seasonings");

  const toggleCategory = (name: string) => {
    setOpenCategory(openCategory === name ? null : name);
  };

  return (
    <div className="w-full flex flex-col gap-3 font-[family-name:var(--font-pixel)]">
      {categories.map((cat) => {
        const isOpen = openCategory === cat.categoryName;
        return (
          <div key={cat.categoryName} className="w-full rounded-[24px] overflow-hidden shadow-sm">
            {/* Accordion Toggle Bar Header */}
            <button
              onClick={() => toggleCategory(cat.categoryName)}
              className="w-full bg-[#9A5443] hover:bg-[#824334] text-white px-6 py-4 flex items-center justify-between text-base sm:text-lg transition-colors border-b border-black/10"
            >
              <span className="font-bold tracking-wide">{cat.categoryName}</span>
              <span className="text-sm select-none transition-transform duration-200">
                {isOpen ? "▲" : "▼"}
              </span>
            </button>

            {/* Expandable Body Panel Box */}
            {isOpen && (
              <div className="w-full bg-white">
                <CategoryTable items={cat.items} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};