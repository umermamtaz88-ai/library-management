import { apiRequest, type QueryParams } from "./api";
import type {
  Member,
  MemberCreate,
  MemberQueryParams,
  MemberUpdate,
  PaginatedData,
} from "@/types";

export const memberService = {
  getAll(params?: MemberQueryParams) {
    return apiRequest<PaginatedData<Member>>("/members", { params: params as QueryParams });
  },

  getById(memberId: string) {
    return apiRequest<Member>(`/members/${memberId}`);
  },

  create(payload: MemberCreate) {
    return apiRequest<Member>("/members", { method: "POST", body: payload });
  },

  update(memberId: string, payload: MemberUpdate) {
    return apiRequest<Member>(`/members/${memberId}`, {
      method: "PUT",
      body: payload,
    });
  },

  delete(memberId: string) {
    return apiRequest<null>(`/members/${memberId}`, { method: "DELETE" });
  },
};
