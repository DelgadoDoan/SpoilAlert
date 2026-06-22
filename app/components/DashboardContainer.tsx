"use client";

import React, { useState } from "react";
import { TrackerTable, FoodItem } from "@/components/TrackerTable";
import { AddEntryModal } from "@/components/AddEntryModal";

interface DashboardContainerProps {
  initialItems: FoodItem[];
}

export const DashboardContainer: React.FC<DashboardContainerProps> = ({ initialItems }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="w-full relative">
      {/* Scrollable Data Table layout container */}
      <TrackerTable items={initialItems} />

      {/* Floating Add Trigger Button placed directly atop view layout bounds */}
      <div className="absolute bottom-4 right-5 z-20">
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-[#9A5443] hover:bg-[#824334] text-white text-[12px] px-4 py-2 rounded-xl font-[family-name:var(--font-pixel)] shadow-md transition-colors border border-transparent active:scale-95"
        >
          Add
        </button>
      </div>

      {/* Add Entry Modal Overlay View Element */}
      <AddEntryModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
};