"use client";

import React, { useTransition } from "react";
import { removeFoodItem } from "@/actions/food";

export interface FoodItem {
  id: string;
  name: string;
  category: string;
  expiryDate: string;
  duration: {
    days: number;
    months: number;
    years: number;
  };
  status: "EXPIRED" | "SAFE";
}

interface TrackerTableProps {
  items: FoodItem[];
}

export const TrackerTable: React.FC<TrackerTableProps> = ({ items }) => {
  const [isPending, startTransition] = useTransition();

  const handleDelete = (idStr: string) => {
    if (confirm("Are you sure you want to remove this item?")) {
      startTransition(async () => {
        const idNum = parseInt(idStr, 10);
        if (isNaN(idNum)) return;
        
        const result = await removeFoodItem(idNum);
        if (!result.success) {
          alert("Failed to delete the item.");
        }
      });
    }
  };

  if (items.length === 0) {
    return (
      <div className="w-full text-center py-12 text-gray-500 font-[family-name:var(--font-pixel)] text-xs bg-white rounded-[32px] border border-[#9A5443]/30 shadow-sm">
        No tracked items found. Click add to begin!
      </div>
    );
  }

  return (
    <div className={`w-full relative bg-white rounded-[32px] overflow-hidden flex flex-col h-[460px] shadow-sm border border-[#9A5443]/20 ${
      isPending ? "opacity-60 pointer-events-none" : ""
    }`}>
      
      {/* Fixed Table Header */}
      <div className="grid grid-cols-6 bg-[#9A5443] text-white text-center text-[11px] sm:text-[13px] py-4 font-[family-name:var(--font-pixel)] select-none shrink-0 z-10">
        <div className="px-1 flex items-center justify-center">Food</div>
        <div className="px-1 border-l border-white/30 flex items-center justify-center">Category</div>
        <div className="px-1 border-l border-white/30 flex items-center justify-center">Expiry Date</div>
        <div className="px-1 border-l border-white/30 flex items-center justify-center flex-col leading-tight">
          <span>Duration</span>
          <span>Before Expiry</span>
        </div>
        <div className="px-1 border-l border-white/30 flex items-center justify-center">Status</div>
        <div className="px-1 border-l border-white/30 flex items-center justify-center">Action</div>
      </div>

      {/* Perfectly Aligned Scrollable Body (Mapped Row-by-Row) */}
      <div className="flex-1 overflow-y-auto flex flex-col relative text-center text-[11px] sm:text-[12px] text-[#1A1A1A] font-[family-name:var(--font-pixel)] custom-scrollbar">
        {items.map((item) => (
          <div 
            key={item.id} 
            className="grid grid-cols-6 border-b border-[#9A5443]/10 hover:bg-gray-50/50 transition-colors shrink-0 min-h-[65px]"
          >
            {/* Cell 1: Food */}
            <div className="px-1 py-2 flex items-center justify-center leading-tight break-all">
              {item.name}
            </div>

            {/* Cell 2: Category */}
            <div className="px-1 py-2 border-l border-[#9A5443]/20 flex items-center justify-center leading-tight break-all">
              {item.category}
            </div>

            {/* Cell 3: Expiry Date */}
            <div className="px-1 py-2 border-l border-[#9A5443]/20 flex items-center justify-center">
              {item.expiryDate}
            </div>

            {/* Cell 4: Duration */}
            <div className="px-1 py-2 border-l border-[#9A5443]/20 flex flex-col justify-center leading-normal text-[10px] sm:text-[11px] text-gray-700">
              <div>{item.duration.days} days</div>
              <div>{item.duration.months} months</div>
              <div>{item.duration.years} years</div>
            </div>

            {/* Cell 5: Status */}
            <div 
              className={`px-1 py-2 border-l border-[#9A5443]/20 flex items-center justify-center font-bold tracking-tight ${
                item.status === "EXPIRED" ? "text-[#D34141]" : "text-[#409445]"
              }`}
            >
              {item.status}
            </div>

            {/* Cell 6: Action */}
            <div className="px-1 py-2 border-l border-[#9A5443]/20 flex items-center justify-center">
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="text-[#D34141] hover:bg-red-50 text-[12px] sm:text-[14px] w-8 h-8 flex items-center justify-center rounded-xl border border-[#D34141]/30 transition-all active:scale-95 shadow-sm bg-white"
                title="Remove item"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Global CSS Injector */}
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #9A5443;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #824334;
        }
      `}</style>
    </div>
  );
};