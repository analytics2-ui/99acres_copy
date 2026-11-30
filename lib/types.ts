export type Role = "builder" | "customer";

export interface Profile {
  id: string;
  full_name: string | null;
  role: Role;
  company_name: string | null;
  phone: string | null;
}

export interface Project {
  id: string;
  builder_id: string;
  title: string;
  description: string | null;
  city: string;
  locality: string | null;
  address: string | null;
  property_type: "Apartment" | "Villa" | "Plot" | "Commercial";
  bhk: string | null;
  min_price: number;
  max_price: number | null;
  area_min: number | null;
  area_max: number | null;
  status: "Upcoming" | "Under Construction" | "Ready to Move";
  rera_id: string | null;
  possession_date: string | null;
  amenities: string[];
  images: string[];
  created_at: string;
  profiles?: Pick<Profile, "full_name" | "company_name" | "phone"> | null;
}

export interface Enquiry {
  id: string;
  project_id: string;
  name: string;
  phone: string;
  email: string | null;
  message: string | null;
  created_at: string;
  projects?: { title: string } | null;
}

export const PROPERTY_TYPES = ["Apartment", "Villa", "Plot", "Commercial"] as const;
export const STATUSES = ["Upcoming", "Under Construction", "Ready to Move"] as const;
export const CITIES = ["Kolkata", "Mumbai", "Delhi", "Bengaluru", "Pune", "Hyderabad", "Chennai", "Noida", "Gurugram"];
export const AMENITIES = [
  "Swimming Pool", "Gym", "Clubhouse", "Kids Play Area", "24x7 Security", "Power Backup",
  "Lift", "Car Parking", "Garden", "Jogging Track", "CCTV", "Community Hall",
];
