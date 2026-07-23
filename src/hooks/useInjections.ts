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

export type Injection = {
  id: string;
  protocolId: string;
  date: Date;
  doseMl: number;
  concentrationMgPerMl: number;
  doseMg: number;
  notes?: string;
  isTrashed?: boolean;
  trashedAt?: Date | null;
  createdAt?: Date | null;
  updatedAt?: Date | null;
};

type InjectionDoc = Omit<
  Injection,
  "id" | "date" | "createdAt" | "updatedAt" | "trashedAt"
> & {
  date: Timestamp;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  trashedAt?: Timestamp;
};

const toDate = (value?: Timestamp | null) =>
  value ? value.toDate() : null;

export function useInjections(uid?: string) {
  const [state, setState] = useState<{
    injections: Injection[];
    loadedUid: string | null;
    error: boolean;
  }>({ injections: [], loadedUid: null, error: false });

  const injections =
    uid && state.loadedUid === uid ? state.injections : [];
  const loading = uid ? state.loadedUid !== uid : false;
  const error = uid && state.loadedUid === uid ? state.error : false;

  useEffect(() => {
    if (!uid) return;

    const q = query(
      collection(db, `users/${uid}/injections`),
      orderBy("date", "desc"),
      limit(200)
    );

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const next = snap.docs.map((doc) => {
          const data = doc.data() as InjectionDoc;
          return {
            id: doc.id,
            ...data,
            date: data.date.toDate(),
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
            trashedAt: toDate(data.trashedAt),
          } as Injection;
        });
        setState({ injections: next, loadedUid: uid, error: false });
      },
      () => {
        // Keep last-known data for this uid instead of wiping to [] — a
        // transient read error must not look like deleted history.
        setState((prev) => ({
          injections: prev.loadedUid === uid ? prev.injections : [],
          loadedUid: uid,
          error: true,
        }));
      }
    );

    return () => unsubscribe();
  }, [uid]);

  return { injections, loading, error };
}
