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

/** Icons a seller can pick for menu items and shops (files in /public/emoji). */
export const FOOD_EMOJI = [
  "ramen", "noodles", "fried-rice", "curry", "rice", "bento", "stew", "egg", "dumpling", "takeout", "spaghetti", "cheese",
  "kuih", "fish-cake", "cake", "cupcake", "shortcake", "doughnut", "chocolate", "ice-cream", "bubble-tea", "cup-straw",
  "tea", "hot-drink", "milk", "coconut", "droplet", "cactus", "ice", "printer", "memo", "paperclip", "package",
];
export const TINTS = ["#FDEBD3", "#FCE4EC", "#E3F0FD", "#E3F5EA", "#FBF3DC", "#ECEBFB"];

export const categoryLabel = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)?.label ?? id;
export const occasionLabel = (id: OccasionId) => OCCASIONS.find((o) => o.id === id)?.label ?? id;
