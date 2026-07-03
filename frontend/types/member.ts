export interface Member {
  member_id: string;
  full_name: string;
  email: string;
  phone: string;
  address: string;
  membership_type: string;
  joined_date: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MemberCreate {
  full_name: string;
  email: string;
  phone: string;
  address: string;
  membership_type: string;
  active?: boolean;
}

export type MemberUpdate = Partial<MemberCreate>;

export interface MemberQueryParams {
  page?: number;
  limit?: number;
  name?: string;
  email?: string;
  active?: boolean;
  membership_type?: string;
}
