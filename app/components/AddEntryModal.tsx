"use client";

import React, { useState } from "react";
import { addFoodItem } from "@/actions/food"; // Adjust path as necessary

interface AddEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddEntryModal: React.FC<AddEntryModalProps> = ({ isOpen, onClose }) => {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [isPending, setIsPending] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !category || !expiryDate) return alert("Please fill all fields");

    setIsPending(true);
    // Format incoming YYYY-MM-DD input date string to match your preferred UI template if desired, 
    // or store natively. Here we match your format expectations.
    const result = await addFoodItem({ name, category, expiryDate });
    setIsPending(false);

    if (result.success) {
      setName("");
      setCategory("");
      setExpiryDate("");
      onClose();
    } else {
      alert("Something went wrong saving the entry.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[1px] p-4">
      <form 
        onSubmit={handleSubmit}
        className="w-full max-w-[360px] bg-white rounded-[32px] border-[3px] border-black p-6 relative flex flex-col gap-5 font-[family-name:var(--font-pixel)] text-[#1A1A1A] shadow-[4px_4px_0px_0px_rgba(0,0,0,0.15)]"
      >
        <button 
          type="button"
          onClick={onClose}
          className="absolute -top-3 -right-3 w-8 h-8 bg-[#9A5443] hover:bg-[#824334] text-white rounded-xl border-[2px] border-black font-bold flex items-center justify-center text-sm shadow-md transition-transform active:scale-95"
        >
          X
        </button>

        {/* Input: Food */}
        <div className="flex flex-col gap-2">
          <label className="text-base font-bold tracking-wide pl-1">Food</label>
          <input 
            type="text" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-white text-base px-4 py-3 rounded-[16px] border-[2px] border-black outline-none focus:bg-gray-50/50"
            required
          />
        </div>

        {/* Input: Category */}
        <div className="flex flex-col gap-2">
          <label className="text-base font-bold tracking-wide pl-1">Category</label>
          <input 
            type="text" 
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-white text-base px-4 py-3 rounded-[16px] border-[2px] border-black outline-none focus:bg-gray-50/50"
            required
          />
        </div>

        {/* Input: Expiry Date */}
        <div className="flex flex-col gap-2">
          <label className="text-base font-bold tracking-wide pl-1">Expiry Date</label>
          <div className="relative w-full">
            <input 
              type="date" 
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="w-full bg-white text-base px-4 py-3 rounded-[16px] border-[2px] border-black outline-none focus:bg-gray-50/50 appearance-none min-h-[52px]"
              required
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-xl select-none">
              🗓️
            </div>
          </div>
        </div>

        {/* Submit Action Button */}
        <div className="w-full mt-2">
          <button 
            type="submit"
            disabled={isPending}
            className="w-full bg-[#9A5443] hover:bg-[#824334] border-[2px] border-black text-white text-lg py-3 rounded-[18px] transition-colors shadow-sm active:translate-y-[1px] disabled:opacity-50"
          >
            {isPending ? "Saving..." : "Save Entry"}
          </button>
        </div>
      </form>
    </div>
  );
};