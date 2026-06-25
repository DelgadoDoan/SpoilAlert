import React from "react";

export interface CategoryFoodItem {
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

interface CategoryTableProps {
  items: CategoryFoodItem[];
}

export const CategoryTable: React.FC<CategoryTableProps> = ({ items }) => {
  if (items.length === 0) {
    return (
      <div className="w-full text-center py-8 text-gray-500 font-[family-name:var(--font-pixel)] text-xs bg-white">
        No items found in this category.
      </div>
    );
  }

  return (
    <div className="w-full bg-white grid grid-cols-4 text-center text-[11px] sm:text-[12px] text-[#1A1A1A] font-[family-name:var(--font-pixel)] border-x border-b border-[#9A5443] max-h-[250px] overflow-y-auto
      [&::-webkit-scrollbar]:w-2
      [&::-webkit-scrollbar-track]:bg-[#f1f1f1]
      [&::-webkit-scrollbar-thumb]:bg-[#9A5443]
      [&::-webkit-scrollbar-thumb]:rounded-full">
      
      {/* Sub Header row */}
      <div className="col-span-4 grid grid-cols-4 bg-[#DCA08F] text-white py-3 border-b border-[#9A5443] select-none text-[10px] sm:text-[11px]">
        <div>Food</div>
        <div className="border-l border-[#9A5443]/30">Expiry date</div>
        <div className="border-l border-[#9A5443]/30">Duration Before Expiry</div>
        <div className="border-l border-[#9A5443]/30">Status</div>
      </div>

      {/* Column 1: Food Names */}
      <div className="flex flex-col py-3 px-1 gap-4 items-center">
        {items.map((item) => (
          <div key={item.id} className="h-[40px] flex items-center justify-center leading-tight">
            {item.name}
          </div>
        ))}
      </div>

      {/* Column 2: Expiry Date */}
      <div className="flex flex-col py-3 px-1 gap-4 items-center border-l border-[#9A5443]/30">
        {items.map((item) => (
          <div key={item.id} className="h-[40px] flex items-center justify-center">
            {item.expiryDate}
          </div>
        ))}
      </div>

      {/* Column 3: Duration */}
      <div className="flex flex-col py-3 px-1 gap-4 items-center border-l border-[#9A5443]/30">
        {items.map((item) => (
          <div key={item.id} className="h-[40px] flex flex-col justify-center leading-tight text-[9px] sm:text-[11px] gap-0.5">
            {item.duration.years > 0 && (
              <div>{item.duration.years} {item.duration.years === 1 ? 'year' : 'years'}</div>
            )}
            <div>{item.duration.months} {item.duration.months === 1 ? 'month' : 'months'}</div>
            <div>{item.duration.days} {item.duration.days === 1 ? 'day' : 'days'}</div>
          </div>
        ))}
      </div>

      {/* Column 4: Status */}
      <div className="flex flex-col py-3 px-1 gap-4 items-center border-l border-[#9A5443]/30">
        {items.map((item) => (
          <div
            key={item.id}
            className={`h-[40px] flex items-center justify-center font-bold tracking-tight ${
              item.status === "EXPIRED" ? "text-[#D34141]" : "text-[#409445]"
            }`}
          >
            {item.status}
          </div>
        ))}
      </div>
    </div>
  );
};