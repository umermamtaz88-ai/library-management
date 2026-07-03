"use client";

import { useCallback, useEffect, useState } from "react";
import { memberService } from "@/services/member.service";
import type { Member, MemberCreate, MemberQueryParams, MemberUpdate, PaginatedData } from "@/types";
import { ApiError } from "@/types";

export function useMembers(initialParams?: MemberQueryParams) {
  const [params, setParams] = useState<MemberQueryParams>(initialParams ?? { page: 1, limit: 10 });
  const [data, setData] = useState<PaginatedData<Member> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await memberService.getAll(params);
      setData(result);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load members");
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    void fetchMembers();
  }, [fetchMembers]);

  const createMember = async (payload: MemberCreate) => {
    const member = await memberService.create(payload);
    await fetchMembers();
    return member;
  };

  const updateMember = async (memberId: string, payload: MemberUpdate) => {
    const member = await memberService.update(memberId, payload);
    await fetchMembers();
    return member;
  };

  const deleteMember = async (memberId: string) => {
    await memberService.delete(memberId);
    await fetchMembers();
  };

  return {
    members: data?.items ?? [],
    pagination: data?.pagination,
    params,
    setParams,
    loading,
    error,
    refetch: fetchMembers,
    createMember,
    updateMember,
    deleteMember,
  };
}

export function useMember(memberId: string) {
  const [member, setMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    memberService
      .getById(memberId)
      .then((result) => {
        if (active) setMember(result);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof ApiError ? err.message : "Failed to load member");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [memberId]);

  return { member, loading, error };
}
