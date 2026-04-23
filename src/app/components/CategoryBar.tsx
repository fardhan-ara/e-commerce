import { Laptop, Shirt, Home, Sofa, Sparkles, Dumbbell, LayoutGrid } from "lucide-react";

const CATEGORIES = [
  { label: "Semua", value: "All", icon: LayoutGrid },
  { label: "Electronics", value: "Electronics", icon: Laptop },
  { label: "Fashion", value: "Fashion", icon: Shirt },
  { label: "Home", value: "Home", icon: Home },
  { label: "Furniture", value: "Furniture", icon: Sofa },
  { label: "Beauty", value: "Beauty", icon: Sparkles },
  { label: "Sports", value: "Sports", icon: Dumbbell },
];

interface CategoryBarProps {
  selected: string;
  onChange: (cat: string) => void;
}

export function CategoryBar({ selected, onChange }: CategoryBarProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
      {CATEGORIES.map(({ label, value, icon: Icon }) => {
        const active = selected === value;
        return (
          <button
            key={value}
            onClick={() => onChange(value)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl whitespace-nowrap text-sm font-medium transition-all shrink-0 ${
              active
                ? "bg-black text-white shadow-sm"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
