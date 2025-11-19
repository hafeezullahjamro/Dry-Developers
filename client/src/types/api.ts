import type { User } from "@shared/schema";

export interface AdminDevelopersResponse {
  approved: User[];
  pending: User[];
}
