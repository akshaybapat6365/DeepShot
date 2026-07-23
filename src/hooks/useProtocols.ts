import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  type Timestamp,
  limit,
} from "firebase/firestore";

import { db } from "@/lib/firebase";

export type Protocol = {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date | null;
  intervalDays: number;
  concentrationMgPerMl: number;
  doseMl: number;
  isActive: boolean;
  themeKey?: string;
  /** Testosterone ester (PK model); defaults to enanthate when absent. */
  esterKey?: string;
  notes?: string;
  isTrashed?: boolean;
  trashedAt?: Date | null;
  createdAt?: Date | null;
  updatedAt?: Date | null;
};

type ProtocolDoc = Omit<
  Protocol,
  "id" | "startDate" | "endDate" | "createdAt" | "updatedAt" | "trashedAt"
> & {
  startDate: Timestamp;
  endDate?: Timestamp | null;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  trashedAt?: Timestamp;
};

const toDate = (value?: Timestamp | null) =>
  value ? value.toDate() : null;

export function useProtocols(uid?: string) {
  const [state, setState] = useState<{
    protocols: Protocol[];
    loadedUid: string | null;
    error: boolean;
  }>({ protocols: [], loadedUid: null, error: false });

  const protocols =
    uid && state.loadedUid === uid ? state.protocols : [];
  const loading = uid ? state.loadedUid !== uid : false;
  const error = uid && state.loadedUid === uid ? state.error : false;

  useEffect(() => {
    if (!uid) return;

    const q = query(
      collection(db, `users/${uid}/protocols`),
      orderBy("startDate", "desc"),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const next = snap.docs.map((doc) => {
          const data = doc.data() as ProtocolDoc;
          return {
            id: doc.id,
            ...data,
            startDate: data.startDate.toDate(),
            endDate: toDate(data.endDate),
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
            trashedAt: toDate(data.trashedAt),
          } as Protocol;
        });
        setState({ protocols: next, loadedUid: uid, error: false });
      },
      () => {
        // Keep last-known data for this uid instead of wiping to [] — a
        // transient read error must not look like deleted protocols.
        setState((prev) => ({
          protocols: prev.loadedUid === uid ? prev.protocols : [],
          loadedUid: uid,
          error: true,
        }));
      }
    );

    return () => unsubscribe();
  }, [uid]);

  return { protocols, loading, error };
}
