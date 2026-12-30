import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type DocumentSnapshot,
  type Firestore,
} from "firebase/firestore";
import {
  compareRecordTimestamp,
  type LocalChartCircleMeta,
  type ResonanceBeacon,
  type ResonanceLink,
  type ResonanceLinkStatus,
} from "../types/models";
import {
  getFirebaseAuth,
  getFirebaseDb,
  isCloudUid,
  logFirestoreError,
  newDocId,
  OperationType,
  timestampToRecord,
} from "./config";
import {
  residentToFirestoreMap,
  snapToResidentProfile,
} from "./firestoreSocialAndPodsRepository";
import type { Unsubscribe } from "./humanDesignStore";

const LOCAL_CIRCLE_META_KEY = "hd_resonance_network_local_v1";

function snapToResonanceLink(snap: DocumentSnapshot): ResonanceLink | null {
  const d = snap.data({ serverTimestamps: "estimate" });
  if (!d) return null;
  const stRaw = String(d.status ?? "proposed");
  const status: ResonanceLinkStatus =
    stRaw === "accepted" || stRaw === "declined" || stRaw === "completed" ? stRaw : "proposed";
  return {
    id: snap.id,
    fromUserId: String(d.fromUserId ?? ""),
    toUserId: String(d.toUserId ?? ""),
    fromName: String(d.fromName ?? "Resident"),
    toName: String(d.toName ?? "Resident"),
    memberUids: Array.isArray(d.memberUids) ? d.memberUids.map(String) : [],
    resonanceScore: Math.max(0, Math.min(100, Number(d.resonanceScore ?? 0))),
    electromagneticChannels: Array.isArray(d.electromagneticChannels)
      ? d.electromagneticChannels.map(String)
      : [],
    exchangeProposal: String(d.exchangeProposal ?? ""),
    locationNote: String(d.locationNote ?? ""),
    status,
    createdAt: timestampToRecord(d.createdAt),
    updatedAt: timestampToRecord(d.updatedAt),
  };
}

function residentToBeacon(
  prof: NonNullable<ReturnType<typeof snapToResidentProfile>>
): ResonanceBeacon {
  return {
    id: prof.userId || prof.id,
    userId: prof.userId || prof.id,
    displayName: prof.displayName || "Resident",
    hdType: prof.hdType,
    authority: prof.authority,
    profileCode: prof.profileCode,
    incarnationCross: prof.incarnationCross,
    incarnationQuarter: prof.incarnationQuarter,
    definedCenters: prof.definedCenters,
    activatedGates: prof.activatedGates,
    sunEarthGateLines: prof.sunEarthGateLines,
    draconicMeanSunGate: prof.draconicMeanSunGate,
    draconicTrueSunGate: prof.draconicTrueSunGate,
    faganSunGate: prof.faganSunGate,
    locationCity: prof.shareLocation ? prof.locationCity : "",
    timezoneId: prof.timezoneId,
    utcOffsetMinutes: prof.utcOffsetMinutes,
    goalsAndDreams: prof.goalsAndDreams,
    energeticOffering: prof.energeticOffering,
    seekingSupport: prof.seekingSupport,
    openForExchange: prof.openForExchange,
    createdAt: prof.createdAt,
    updatedAt: prof.updatedAt,
  };
}

export class ResonanceRepository {
  private localMeta: Record<string, LocalChartCircleMeta>;
  private metaListeners = new Set<() => void>();

  constructor(private readonly useCloud: boolean, private readonly db: Firestore = getFirebaseDb()) {
    this.localMeta = this.loadLocalMeta();
  }

  private loadLocalMeta(): Record<string, LocalChartCircleMeta> {
    try {
      const raw =
        typeof localStorage !== "undefined" ? localStorage.getItem(LOCAL_CIRCLE_META_KEY) : null;
      if (!raw) return {};
      const parsed = JSON.parse(raw) as Record<string, LocalChartCircleMeta>;
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  private persistLocalMeta(): void {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(LOCAL_CIRCLE_META_KEY, JSON.stringify(this.localMeta));
      }
    } catch {
      // Ignore storage quota errors
    }
  }

  getLocalCircleMetaSnapshot(): Record<string, LocalChartCircleMeta> {
    return this.localMeta;
  }

  subscribeLocalCircleMeta(
    cb: (meta: Record<string, LocalChartCircleMeta>) => void
  ): Unsubscribe {
    const emit = () => cb(this.localMeta);
    this.metaListeners.add(emit);
    emit();
    return () => {
      this.metaListeners.delete(emit);
    };
  }

  saveLocalCircleMeta(meta: LocalChartCircleMeta): void {
    this.localMeta = {
      ...this.localMeta,
      [meta.chartId]: meta,
    };
    this.persistLocalMeta();
    for (const l of this.metaListeners) l();
  }

  subscribeOwnCloudBeacon(
    userId: string,
    cb: (beacon: ResonanceBeacon | null) => void
  ): Unsubscribe {
    if (!this.useCloud || !isCloudUid(userId)) {
      cb(null);
      return () => {};
    }
    const path = `residents/${userId}`;
    return onSnapshot(
      doc(this.db, "residents", userId),
      (snap) => {
        const prof = snap.exists() ? snapToResidentProfile(snap) : null;
        cb(prof ? residentToBeacon(prof) : null);
      },
      (err) => {
        logFirestoreError(err, OperationType.GET, path);
        cb(null);
      }
    );
  }

  subscribeOpenCloudBeacons(
    userId: string,
    cb: (beacons: ResonanceBeacon[]) => void
  ): Unsubscribe {
    if (!this.useCloud || !isCloudUid(userId)) {
      cb([]);
      return () => {};
    }
    const q = query(collection(this.db, "residents"), where("discoverable", "==", true), limit(60));
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map(snapToResidentProfile)
          .filter(
            (p): p is NonNullable<typeof p> =>
              p !== null && p.userId !== userId && p.openForExchange
          )
          .map(residentToBeacon);
        cb(list);
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, "residents");
        cb([]);
      }
    );
  }

  subscribeMyResonanceLinks(
    userId: string,
    cb: (links: ResonanceLink[]) => void
  ): Unsubscribe {
    if (!this.useCloud || !isCloudUid(userId)) {
      cb([]);
      return () => {};
    }
    const q = query(
      collection(this.db, "resonance_links"),
      where("memberUids", "array-contains", userId),
      limit(50)
    );
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map(snapToResonanceLink)
          .filter((l): l is ResonanceLink => l !== null)
          .sort((a, b) =>
            compareRecordTimestamp(b.updatedAt ?? b.createdAt, a.updatedAt ?? a.createdAt)
          );
        cb(list);
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, "resonance_links");
        cb([]);
      }
    );
  }

  async upsertOwnCloudBeacon(beacon: ResonanceBeacon): Promise<void> {
    if (!this.useCloud) {
      throw new Error("Sign in with Google to publish your Cloud Beacon.");
    }
    const uid = getFirebaseAuth().currentUser?.uid || beacon.userId;
    if (!isCloudUid(uid)) {
      throw new Error("Sign in with Google to publish your Cloud Beacon.");
    }
    const path = `residents/${uid}`;
    try {
      const ref = doc(this.db, "residents", uid);
      const existingSnap = await getDoc(ref).catch(() => null);
      const existing = existingSnap?.exists() ? snapToResidentProfile(existingSnap) : null;
      const merged = {
        id: uid,
        userId: uid,
        displayName: beacon.displayName || existing?.displayName || "Resident",
        hdType: beacon.hdType,
        authority: beacon.authority,
        profileCode: beacon.profileCode,
        incarnationCross: beacon.incarnationCross,
        incarnationQuarter: beacon.incarnationQuarter,
        definedCenters: beacon.definedCenters,
        activatedGates: beacon.activatedGates,
        sunEarthGateLines: beacon.sunEarthGateLines,
        draconicMeanSunGate: beacon.draconicMeanSunGate,
        draconicTrueSunGate: beacon.draconicTrueSunGate,
        faganSunGate: beacon.faganSunGate,
        locationCity: beacon.locationCity,
        timezoneId: beacon.timezoneId,
        utcOffsetMinutes: beacon.utcOffsetMinutes,
        interests: existing?.interests ?? [],
        skills: existing?.skills ?? [],
        goalsAndDreams: beacon.goalsAndDreams,
        energeticOffering: beacon.energeticOffering,
        seekingSupport: beacon.seekingSupport,
        endeavors: existing?.endeavors ?? "",
        discoverable: true,
        shareLocation: existing?.shareLocation ?? true,
        openForExchange: beacon.openForExchange,
        avatarBase64: existing?.avatarBase64 ?? null,
        digitalTwinEnabled: existing?.digitalTwinEnabled ?? false,
        digitalTwinName: existing?.digitalTwinName ?? "Mirror Companion",
        digitalTwinAddress:
          existing?.digitalTwinAddress || `onto://humandesign.circle/${uid}/mirror-twin`,
      };
      await setDoc(ref, residentToFirestoreMap(merged, existingSnap?.get("createdAt")));
    } catch (e) {
      logFirestoreError(e, OperationType.WRITE, path);
      throw e;
    }
  }

  async proposeResonanceLink(params: {
    toBeacon: ResonanceBeacon;
    fromName: string;
    resonanceScore: number;
    electromagneticChannels: string[];
    exchangeProposal: string;
    locationNote: string;
  }): Promise<string> {
    if (!this.useCloud) {
      throw new Error("Sign in with Google to send cloud exchange proposals.");
    }
    const uid = getFirebaseAuth().currentUser?.uid;
    if (!uid || !isCloudUid(uid)) {
      throw new Error("Google Sign-In required to send live exchange proposals.");
    }
    if (params.toBeacon.userId === uid || params.toBeacon.userId.startsWith("saved_")) {
      throw new Error("Select a discoverable network resident for live cloud exchange proposals.");
    }
    const linkId = `${uid}_${params.toBeacon.userId}_${newDocId(8)}`;
    const path = `resonance_links/${linkId}`;
    try {
      await setDoc(doc(this.db, "resonance_links", linkId), {
        fromUserId: uid,
        toUserId: params.toBeacon.userId,
        fromName: params.fromName.trim().slice(0, 120) || "Resident",
        toName: params.toBeacon.displayName.trim().slice(0, 120) || "Resident",
        memberUids: [uid, params.toBeacon.userId],
        resonanceScore: Math.max(0, Math.min(100, Math.round(params.resonanceScore))),
        electromagneticChannels: params.electromagneticChannels.slice(0, 36),
        exchangeProposal:
          params.exchangeProposal.trim().slice(0, 1200) || "Resonance exploration",
        locationNote: params.locationNote.trim().slice(0, 200),
        status: "proposed",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      // Notify recipient
      const notifId = `notif_${newDocId(16)}`;
      await setDoc(doc(this.db, "users", params.toBeacon.userId, "notifications", notifId), {
        recipientUid: params.toBeacon.userId,
        fromUid: uid,
        fromName: params.fromName.trim().slice(0, 120) || "Resident",
        kind: "resonance_proposal",
        title: `New Resonance Proposal (${Math.round(params.resonanceScore)}%)`,
        body: params.exchangeProposal.trim().slice(0, 400),
        targetId: linkId,
        read: false,
        createdAt: serverTimestamp(),
      }).catch(() => {});
      return linkId;
    } catch (e) {
      logFirestoreError(e, OperationType.CREATE, path);
      throw e;
    }
  }

  async updateLinkStatus(linkId: string, nextStatus: ResonanceLinkStatus): Promise<void> {
    if (!this.useCloud) {
      throw new Error("Cloud exchange updates require Firestore connection.");
    }
    const path = `resonance_links/${linkId}`;
    try {
      await updateDoc(doc(this.db, "resonance_links", linkId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (e) {
      logFirestoreError(e, OperationType.UPDATE, path);
      throw e;
    }
  }
}
