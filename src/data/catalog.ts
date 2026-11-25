import type { CategoryId, GarmentShape, OccasionId } from "./types";

export const CATEGORIES: { id: CategoryId; label: string; shape: GarmentShape }[] = [
  { id: "hijabs", label: "Hijabs", shape: "hijab" },
  { id: "tops", label: "Tops", shape: "top" },
  { id: "bottoms", label: "Bottoms", shape: "skirt" },
  { id: "dresses", label: "Dresses", shape: "dress" },
  { id: "baju-kurung", label: "Baju Kurung", shape: "kurung" },
  { id: "baju-kebaya", label: "Baju Kebaya", shape: "kebaya" },
  { id: "blazers", label: "Blazers & Formal Wear", shape: "blazer" },
  { id: "shoes", label: "Shoes & Heels", shape: "heels" },
  { id: "bags", label: "Bags", shape: "bag" },
  { id: "accessories", label: "Accessories", shape: "ring" },
];

export const OCCASIONS: { id: OccasionId; label: string }[] = [
  { id: "class", label: "Class / Daily Wear" },
  { id: "presentations", label: "Presentations" },
  { id: "faculty-events", label: "Faculty Events" },
  { id: "formal-events", label: "Formal Events" },
  { id: "convocation", label: "Convocation" },
  { id: "pre-convo", label: "Pre-Convocation Photoshoots" },
  { id: "casual", label: "Casual Outings" },
];

export const categoryLabel = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)?.label ?? id;
export const occasionLabel = (id: OccasionId) => OCCASIONS.find((o) => o.id === id)?.label ?? id;
