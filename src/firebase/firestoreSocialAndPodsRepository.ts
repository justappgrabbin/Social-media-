import {
  collection,
  deleteDoc,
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
  type ChannelMessageRecord,
  type CloudCommentRecord,
  type CloudPostRecord,
  type CloudStoryRecord,
  type DmMessageRecord,
  type InAppNotification,
  type MyLifeVaultEntry,
  type PodMemberRecord,
  type PodMessageRecord,
  type PodRecord,
  type PodResourceKind,
  type PodResourceRecord,
  type PodRole,
  type ProvenanceEvidenceState,
  type ResidentProfile,
  type SocialReactionKind,
} from "../types/models";
import {
  getFirebaseDb,
  isCloudUid,
  logFirestoreError,
  newDocId,
  OperationType,
  timestampToRecord,
} from "./config";
import type { Unsubscribe } from "./humanDesignStore";

const ALL_PENTA_GATES = new Set([1, 2, 5, 7, 8, 13, 14, 15, 29, 31, 33, 46]);

export function canonicalDmThreadId(uidA: string, uidB: string): string {
  const [a, b] = [uidA, uidB].sort();
  return `${a}_${b}`;
}

export function snapToResidentProfile(snap: DocumentSnapshot): ResidentProfile | null {
  const d = snap.data({ serverTimestamps: "estimate" });
  if (!d) return null;
  return {
    id: snap.id,
    userId: typeof d.userId === "string" && d.userId ? d.userId : snap.id,
    displayName: String(d.displayName ?? "Resident"),
    hdType: String(d.hdType ?? ""),
    authority: String(d.authority ?? ""),
    profileCode: String(d.profileCode ?? ""),
    incarnationCross: String(d.incarnationCross ?? ""),
    incarnationQuarter: String(d.incarnationQuarter ?? ""),
    definedCenters: Array.isArray(d.definedCenters) ? d.definedCenters.map(String) : [],
    activatedGates: Array.isArray(d.activatedGates) ? d.activatedGates.map(Number) : [],
    sunEarthGateLines: Array.isArray(d.sunEarthGateLines) ? d.sunEarthGateLines.map(String) : [],
    draconicMeanSunGate: Math.max(1, Math.min(64, Number(d.draconicMeanSunGate ?? 1))),
    draconicTrueSunGate: Math.max(1, Math.min(64, Number(d.draconicTrueSunGate ?? 1))),
    faganSunGate: Math.max(1, Math.min(64, Number(d.faganSunGate ?? 1))),
    locationCity: String(d.locationCity ?? ""),
    timezoneId: String(d.timezoneId ?? "UTC"),
    utcOffsetMinutes: Number(d.utcOffsetMinutes ?? 0),
    interests: Array.isArray(d.interests) ? d.interests.map(String) : [],
    skills: Array.isArray(d.skills) ? d.skills.map(String) : [],
    goalsAndDreams: String(d.goalsAndDreams ?? ""),
    energeticOffering: String(d.energeticOffering ?? ""),
    seekingSupport: String(d.seekingSupport ?? ""),
    endeavors: String(d.endeavors ?? ""),
    discoverable: Boolean(d.discoverable),
    shareLocation: Boolean(d.shareLocation),
    openForExchange: Boolean(d.openForExchange),
    avatarBase64: typeof d.avatarBase64 === "string" ? d.avatarBase64 : null,
    digitalTwinEnabled: Boolean(d.digitalTwinEnabled),
    digitalTwinName: String(d.digitalTwinName ?? "Mirror Companion"),
    digitalTwinAddress: String(d.digitalTwinAddress ?? ""),
    createdAt: timestampToRecord(d.createdAt),
    updatedAt: timestampToRecord(d.updatedAt),
  };
}

export function residentToFirestoreMap(
  profile: ResidentProfile,
  existingCreatedAt?: unknown
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    userId: profile.userId,
    displayName: profile.displayName.trim().slice(0, 120) || "Resident",
    hdType: profile.hdType.slice(0, 64),
    authority: profile.authority.slice(0, 80),
    profileCode: profile.profileCode.slice(0, 20),
    incarnationCross: profile.incarnationCross.slice(0, 160),
    incarnationQuarter: profile.incarnationQuarter.slice(0, 64),
    definedCenters: profile.definedCenters.slice(0, 9),
    activatedGates: Array.from(new Set(profile.activatedGates)).slice(0, 64),
    sunEarthGateLines: profile.sunEarthGateLines.slice(0, 16),
    draconicMeanSunGate: Math.max(1, Math.min(64, Math.round(profile.draconicMeanSunGate))),
    draconicTrueSunGate: Math.max(1, Math.min(64, Math.round(profile.draconicTrueSunGate))),
    faganSunGate: Math.max(1, Math.min(64, Math.round(profile.faganSunGate))),
    locationCity: profile.locationCity.trim().slice(0, 140),
    timezoneId: profile.timezoneId.trim().slice(0, 100) || "UTC",
    utcOffsetMinutes: Math.max(-840, Math.min(840, Math.round(profile.utcOffsetMinutes))),
    interests: profile.interests.map((s) => s.trim()).filter(Boolean).slice(0, 30),
    skills: profile.skills.map((s) => s.trim()).filter(Boolean).slice(0, 30),
    goalsAndDreams: profile.goalsAndDreams.trim().slice(0, 1200),
    energeticOffering: profile.energeticOffering.trim().slice(0, 1200),
    seekingSupport: profile.seekingSupport.trim().slice(0, 1200),
    endeavors: profile.endeavors.trim().slice(0, 1200),
    discoverable: Boolean(profile.discoverable),
    shareLocation: Boolean(profile.shareLocation),
    openForExchange: Boolean(profile.openForExchange),
    digitalTwinEnabled: Boolean(profile.digitalTwinEnabled),
    digitalTwinName: profile.digitalTwinName.trim().slice(0, 80) || "Mirror Companion",
    digitalTwinAddress:
      profile.digitalTwinAddress.trim().slice(0, 160) ||
      `onto://humandesign.circle/${profile.userId}/mirror-twin`,
    updatedAt: serverTimestamp(),
  };
  if (profile.avatarBase64 && profile.avatarBase64.length > 0 && profile.avatarBase64.length <= 320_000) {
    payload.avatarBase64 = profile.avatarBase64;
  }
  payload.createdAt = existingCreatedAt ?? serverTimestamp();
  return payload;
}

function snapToCloudPost(snap: DocumentSnapshot): CloudPostRecord | null {
  const d = snap.data({ serverTimestamps: "estimate" });
  if (!d) return null;
  const provRaw = String(d.provenanceState ?? "HYPOTHESIS");
  const prov: ProvenanceEvidenceState =
    provRaw === "SYMBOLIC_INTERPRETATION" ||
    provRaw === "DIRECT_OBSERVATION" ||
    provRaw === "VERIFIED_RESULT"
      ? provRaw
      : "HYPOTHESIS";
  const reactionMap: Record<string, string> = {};
  if (d.reactionMap && typeof d.reactionMap === "object") {
    for (const [k, v] of Object.entries(d.reactionMap as Record<string, unknown>)) {
      if (typeof v === "string") reactionMap[k] = v;
    }
  }
  return {
    id: snap.id,
    authorId: String(d.authorId ?? ""),
    authorName: String(d.authorName ?? "Resident"),
    authorBadge: String(d.authorBadge ?? ""),
    authorAvatarBase64: typeof d.authorAvatarBase64 === "string" ? d.authorAvatarBase64 : null,
    tag: String(d.tag ?? "Reflection"),
    bodyText: String(d.bodyText ?? ""),
    imageBase64: typeof d.imageBase64 === "string" ? d.imageBase64 : null,
    visibility: d.visibility === "private" ? "private" : "public",
    provenanceState: prov,
    reactionMap,
    commentCount: Number(d.commentCount ?? 0),
    createdAt: timestampToRecord(d.createdAt),
    updatedAt: timestampToRecord(d.updatedAt),
  };
}

function snapToCloudStory(snap: DocumentSnapshot): CloudStoryRecord | null {
  const d = snap.data({ serverTimestamps: "estimate" });
  if (!d) return null;
  return {
    id: snap.id,
    authorId: String(d.authorId ?? ""),
    authorName: String(d.authorName ?? "Resident"),
    authorBadge: String(d.authorBadge ?? ""),
    headline: String(d.headline ?? "Pulse"),
    bodyText: String(d.bodyText ?? ""),
    imageBase64: typeof d.imageBase64 === "string" ? d.imageBase64 : null,
    ringSegments: Math.max(1, Math.min(12, Number(d.ringSegments ?? 3))),
    visibility: d.visibility === "private" ? "private" : "public",
    createdAt: timestampToRecord(d.createdAt),
  };
}

function snapToPod(snap: DocumentSnapshot): PodRecord | null {
  const d = snap.data({ serverTimestamps: "estimate" });
  if (!d) return null;
  return {
    id: snap.id,
    ownerUid: String(d.ownerUid ?? ""),
    name: String(d.name ?? "Untitled Pod"),
    purpose: String(d.purpose ?? ""),
    focusDomain: String(d.focusDomain ?? "Co-Research"),
    visibility: d.visibility === "invite_only" ? "invite_only" : "public",
    neededSkills: Array.isArray(d.neededSkills) ? d.neededSkills.map(String) : [],
    openPositions: Array.isArray(d.openPositions) ? d.openPositions.map(String) : [],
    pentaGatesCovered: Array.isArray(d.pentaGatesCovered) ? d.pentaGatesCovered.map(Number) : [],
    memberUids: Array.isArray(d.memberUids) ? d.memberUids.map(String) : [],
    createdAt: timestampToRecord(d.createdAt),
    updatedAt: timestampToRecord(d.updatedAt),
  };
}

function snapToPodMember(snap: DocumentSnapshot): PodMemberRecord | null {
  const d = snap.data({ serverTimestamps: "estimate" });
  if (!d) return null;
  const r = String(d.role ?? "member");
  const role: PodRole = r === "owner" || r === "admin" ? r : "member";
  return {
    id: snap.id,
    uid: String(d.uid ?? snap.id),
    displayName: String(d.displayName ?? "Resident"),
    role,
    hdType: String(d.hdType ?? ""),
    skills: Array.isArray(d.skills) ? d.skills.map(String) : [],
    activatedGates: Array.isArray(d.activatedGates) ? d.activatedGates.map(Number) : [],
    joinedAt: timestampToRecord(d.joinedAt),
  };
}

function snapToVaultEntry(snap: DocumentSnapshot): MyLifeVaultEntry | null {
  const d = snap.data({ serverTimestamps: "estimate" });
  if (!d) return null;
  return {
    id: snap.id,
    userId: String(d.userId ?? ""),
    layerKey: String(d.layerKey ?? "philosophy"),
    title: String(d.title ?? ""),
    content: String(d.content ?? ""),
    moodOrEnergy: String(d.moodOrEnergy ?? ""),
    tags: Array.isArray(d.tags) ? d.tags.map(String) : [],
    sharedToCircle: Boolean(d.sharedToCircle),
    createdAt: timestampToRecord(d.createdAt),
    updatedAt: timestampToRecord(d.updatedAt),
  };
}

export class FirestoreSocialAndPodsRepository {
  private readonly db: Firestore;

  constructor(db?: Firestore) {
    this.db = db ?? getFirebaseDb();
  }

  subscribeOwnResidentProfile(
    uid: string,
    onData: (profile: ResidentProfile | null) => void
  ): Unsubscribe {
    if (!isCloudUid(uid)) {
      onData(null);
      return () => {};
    }
    const path = `residents/${uid}`;
    return onSnapshot(
      doc(this.db, "residents", uid),
      (snap) => {
        onData(snap.exists() ? snapToResidentProfile(snap) : null);
      },
      (err) => {
        logFirestoreError(err, OperationType.GET, path);
        onData(null);
      }
    );
  }

  subscribeDiscoverableResidents(
    currentUid: string,
    onData: (residents: ResidentProfile[]) => void
  ): Unsubscribe {
    if (!isCloudUid(currentUid)) {
      onData([]);
      return () => {};
    }
    const q = query(collection(this.db, "residents"), where("discoverable", "==", true), limit(60));
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => snapToResidentProfile(d))
          .filter((r): r is ResidentProfile => r !== null)
          .sort((a, b) => a.displayName.toLowerCase().localeCompare(b.displayName.toLowerCase()));
        onData(list);
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, "residents");
        onData([]);
      }
    );
  }

  async upsertResidentProfile(profile: ResidentProfile): Promise<void> {
    if (!isCloudUid(profile.userId)) {
      throw new Error("Google Sign-In required for resident cloud sync.");
    }
    const path = `residents/${profile.userId}`;
    try {
      const ref = doc(this.db, "residents", profile.userId);
      const existing = await getDoc(ref).catch(() => null);
      const createdAtVal = existing?.exists() ? existing.get("createdAt") : undefined;
      await setDoc(ref, residentToFirestoreMap(profile, createdAtVal));
    } catch (e) {
      logFirestoreError(e, OperationType.WRITE, path);
      throw e;
    }
  }

  subscribeCircleFeed(
    currentUid: string,
    onData: (posts: CloudPostRecord[]) => void
  ): Unsubscribe {
    if (!isCloudUid(currentUid)) {
      onData([]);
      return () => {};
    }
    let pubList: CloudPostRecord[] = [];
    let mineList: CloudPostRecord[] = [];
    const emit = () => {
      const merged = new Map<string, CloudPostRecord>();
      for (const p of mineList) merged.set(p.id, p);
      for (const p of pubList) merged.set(p.id, p);
      const sorted = Array.from(merged.values()).sort((a, b) =>
        compareRecordTimestamp(b.createdAt ?? b.updatedAt, a.createdAt ?? a.updatedAt)
      );
      onData(sorted);
    };

    const unsubPub = onSnapshot(
      query(collection(this.db, "posts"), where("visibility", "==", "public"), limit(60)),
      (snap) => {
        pubList = snap.docs.map(snapToCloudPost).filter((p): p is CloudPostRecord => p !== null);
        emit();
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, "posts(public)");
        pubList = [];
        emit();
      }
    );
    const unsubMine = onSnapshot(
      query(collection(this.db, "posts"), where("authorId", "==", currentUid), limit(40)),
      (snap) => {
        mineList = snap.docs.map(snapToCloudPost).filter((p): p is CloudPostRecord => p !== null);
        emit();
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, "posts(mine)");
        mineList = [];
        emit();
      }
    );

    return () => {
      unsubPub();
      unsubMine();
    };
  }

  async createPost(params: {
    authorId: string;
    authorName: string;
    authorBadge: string;
    authorAvatarBase64?: string | null;
    tag: string;
    bodyText: string;
    imageBase64?: string | null;
    visibility: "public" | "private";
    provenanceState: ProvenanceEvidenceState;
  }): Promise<string> {
    const id = newDocId(24);
    const path = `posts/${id}`;
    const payload: Record<string, unknown> = {
      authorId: params.authorId,
      authorName: params.authorName.trim().slice(0, 120) || "Resident",
      authorBadge: params.authorBadge.trim().slice(0, 80),
      tag: params.tag.trim().slice(0, 80) || "Reflection",
      bodyText: params.bodyText.trim().slice(0, 4000) || "...",
      visibility: params.visibility === "private" ? "private" : "public",
      provenanceState: params.provenanceState,
      reactionMap: {},
      commentCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (params.authorAvatarBase64 && params.authorAvatarBase64.length <= 320_000) {
      payload.authorAvatarBase64 = params.authorAvatarBase64;
    }
    if (params.imageBase64 && params.imageBase64.length <= 350_000) {
      payload.imageBase64 = params.imageBase64;
    }
    try {
      await setDoc(doc(this.db, "posts", id), payload);
      return id;
    } catch (e) {
      logFirestoreError(e, OperationType.CREATE, path);
      throw e;
    }
  }

  async togglePostReaction(
    postId: string,
    uid: string,
    reaction: SocialReactionKind
  ): Promise<void> {
    const path = `posts/${postId}`;
    try {
      const ref = doc(this.db, "posts", postId);
      const snap = await getDoc(ref);
      const rawMap = snap.get("reactionMap") as Record<string, unknown> | undefined;
      const nextMap: Record<string, string> = {};
      if (rawMap && typeof rawMap === "object") {
        for (const [k, v] of Object.entries(rawMap)) {
          if (typeof v === "string") nextMap[k] = v;
        }
      }
      if (nextMap[uid] === reaction) {
        delete nextMap[uid];
      } else {
        nextMap[uid] = reaction;
      }
      await updateDoc(ref, {
        reactionMap: nextMap,
        updatedAt: serverTimestamp(),
      });
    } catch (e) {
      logFirestoreError(e, OperationType.UPDATE, path);
      throw e;
    }
  }

  subscribeComments(postId: string, onData: (comments: CloudCommentRecord[]) => void): Unsubscribe {
    if (!postId) {
      onData([]);
      return () => {};
    }
    const path = `posts/${postId}/comments`;
    return onSnapshot(
      query(collection(this.db, "posts", postId, "comments"), limit(100)),
      (snap) => {
        const list: CloudCommentRecord[] = snap.docs
          .map((d) => {
            const data = d.data({ serverTimestamps: "estimate" });
            return {
              id: d.id,
              authorId: String(data.authorId ?? ""),
              authorName: String(data.authorName ?? "Resident"),
              text: String(data.text ?? ""),
              createdAt: timestampToRecord(data.createdAt),
            };
          })
          .sort((a, b) => compareRecordTimestamp(a.createdAt, b.createdAt));
        onData(list);
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, path);
        onData([]);
      }
    );
  }

  async addComment(params: {
    postId: string;
    postAuthorId: string;
    authorId: string;
    authorName: string;
    text: string;
  }): Promise<string> {
    const commentId = newDocId(24);
    const path = `posts/${params.postId}/comments/${commentId}`;
    const cleanText = params.text.trim().slice(0, 1200);
    if (!cleanText) throw new Error("Comment cannot be empty");
    try {
      const postRef = doc(this.db, "posts", params.postId);
      await setDoc(doc(postRef, "comments", commentId), {
        authorId: params.authorId,
        authorName: params.authorName.trim().slice(0, 120) || "Resident",
        text: cleanText,
        createdAt: serverTimestamp(),
      });
      const postSnap = await getDoc(postRef).catch(() => null);
      const count = Number(postSnap?.get("commentCount") ?? 0) + 1;
      await updateDoc(postRef, {
        commentCount: count,
        updatedAt: serverTimestamp(),
      }).catch(() => {});
      if (params.postAuthorId && params.postAuthorId !== params.authorId) {
        await this.sendNotification({
          recipientUid: params.postAuthorId,
          fromUid: params.authorId,
          fromName: params.authorName,
          kind: "comment",
          title: "New comment on your reflection",
          body: cleanText.slice(0, 200),
          targetId: params.postId,
        }).catch(() => {});
      }
      return commentId;
    } catch (e) {
      logFirestoreError(e, OperationType.CREATE, path);
      throw e;
    }
  }

  subscribeStories(currentUid: string, onData: (stories: CloudStoryRecord[]) => void): Unsubscribe {
    if (!isCloudUid(currentUid)) {
      onData([]);
      return () => {};
    }
    let pubList: CloudStoryRecord[] = [];
    let mineList: CloudStoryRecord[] = [];
    const emit = () => {
      const merged = new Map<string, CloudStoryRecord>();
      for (const s of mineList) merged.set(s.id, s);
      for (const s of pubList) merged.set(s.id, s);
      const sorted = Array.from(merged.values()).sort((a, b) =>
        compareRecordTimestamp(b.createdAt, a.createdAt)
      );
      onData(sorted);
    };
    const u1 = onSnapshot(
      query(collection(this.db, "stories"), where("visibility", "==", "public"), limit(40)),
      (snap) => {
        pubList = snap.docs.map(snapToCloudStory).filter((s): s is CloudStoryRecord => s !== null);
        emit();
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, "stories(public)");
        pubList = [];
        emit();
      }
    );
    const u2 = onSnapshot(
      query(collection(this.db, "stories"), where("authorId", "==", currentUid), limit(20)),
      (snap) => {
        mineList = snap.docs.map(snapToCloudStory).filter((s): s is CloudStoryRecord => s !== null);
        emit();
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, "stories(mine)");
        mineList = [];
        emit();
      }
    );
    return () => {
      u1();
      u2();
    };
  }

  async createStory(params: {
    authorId: string;
    authorName: string;
    authorBadge: string;
    headline: string;
    bodyText: string;
    imageBase64?: string | null;
    ringSegments: number;
    visibility?: "public" | "private";
  }): Promise<string> {
    const id = newDocId(24);
    const path = `stories/${id}`;
    const payload: Record<string, unknown> = {
      authorId: params.authorId,
      authorName: params.authorName.trim().slice(0, 120) || "Resident",
      authorBadge: params.authorBadge.trim().slice(0, 80),
      headline: params.headline.trim().slice(0, 140) || "Daily Pulse",
      bodyText: params.bodyText.trim().slice(0, 1500) || "...",
      ringSegments: Math.max(1, Math.min(12, Math.round(params.ringSegments))),
      visibility: params.visibility === "private" ? "private" : "public",
      createdAt: serverTimestamp(),
    };
    if (params.imageBase64 && params.imageBase64.length <= 350_000) {
      payload.imageBase64 = params.imageBase64;
    }
    try {
      await setDoc(doc(this.db, "stories", id), payload);
      return id;
    } catch (e) {
      logFirestoreError(e, OperationType.CREATE, path);
      throw e;
    }
  }

  subscribeChannelMessages(
    channelId: string,
    onData: (messages: ChannelMessageRecord[]) => void
  ): Unsubscribe {
    if (!channelId) {
      onData([]);
      return () => {};
    }
    const path = `channels/${channelId}/messages`;
    return onSnapshot(
      query(collection(this.db, "channels", channelId, "messages"), limit(100)),
      (snap) => {
        const list: ChannelMessageRecord[] = snap.docs
          .map((d) => {
            const data = d.data({ serverTimestamps: "estimate" });
            return {
              id: d.id,
              channelId: String(data.channelId ?? channelId),
              senderId: String(data.senderId ?? ""),
              senderName: String(data.senderName ?? "Resident"),
              text: String(data.text ?? ""),
              imageBase64: typeof data.imageBase64 === "string" ? data.imageBase64 : null,
              createdAt: timestampToRecord(data.createdAt),
            };
          })
          .sort((a, b) => compareRecordTimestamp(a.createdAt, b.createdAt));
        onData(list);
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, path);
        onData([]);
      }
    );
  }

  async sendChannelMessage(params: {
    channelId: string;
    senderId: string;
    senderName: string;
    text: string;
    imageBase64?: string | null;
  }): Promise<string> {
    const msgId = newDocId(24);
    const path = `channels/${params.channelId}/messages/${msgId}`;
    const payload: Record<string, unknown> = {
      channelId: params.channelId,
      senderId: params.senderId,
      senderName: params.senderName.trim().slice(0, 120) || "Resident",
      text: params.text.trim().slice(0, 2000),
      createdAt: serverTimestamp(),
    };
    if (params.imageBase64 && params.imageBase64.length <= 350_000) {
      payload.imageBase64 = params.imageBase64;
    }
    try {
      await setDoc(doc(this.db, "channels", params.channelId, "messages", msgId), payload);
      return msgId;
    } catch (e) {
      logFirestoreError(e, OperationType.CREATE, path);
      throw e;
    }
  }

  subscribeDmMessages(
    myUid: string,
    peerUid: string,
    onData: (messages: DmMessageRecord[]) => void
  ): Unsubscribe {
    if (!isCloudUid(myUid) || !isCloudUid(peerUid)) {
      onData([]);
      return () => {};
    }
    const threadId = canonicalDmThreadId(myUid, peerUid);
    const path = `dm_threads/${threadId}/messages`;
    return onSnapshot(
      query(collection(this.db, "dm_threads", threadId, "messages"), limit(100)),
      (snap) => {
        const list: DmMessageRecord[] = snap.docs
          .map((d) => {
            const data = d.data({ serverTimestamps: "estimate" });
            return {
              id: d.id,
              threadId: String(data.threadId ?? threadId),
              senderId: String(data.senderId ?? ""),
              senderName: String(data.senderName ?? "Resident"),
              text: String(data.text ?? ""),
              imageBase64: typeof data.imageBase64 === "string" ? data.imageBase64 : null,
              createdAt: timestampToRecord(data.createdAt),
            };
          })
          .sort((a, b) => compareRecordTimestamp(a.createdAt, b.createdAt));
        onData(list);
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, path);
        onData([]);
      }
    );
  }

  async sendDmMessage(params: {
    myUid: string;
    myName: string;
    peerUid: string;
    peerName: string;
    text: string;
    imageBase64?: string | null;
  }): Promise<string> {
    const threadId = canonicalDmThreadId(params.myUid, params.peerUid);
    const cleanText = params.text.trim().slice(0, 2000);
    const path = `dm_threads/${threadId}`;
    try {
      const sortedUids = [params.myUid, params.peerUid].sort();
      const threadRef = doc(this.db, "dm_threads", threadId);
      await setDoc(threadRef, {
        memberUids: sortedUids,
        memberNames: {
          [params.myUid]: params.myName.slice(0, 120),
          [params.peerUid]: params.peerName.slice(0, 120),
        },
        lastMessageText: (cleanText || "[Image]").slice(0, 400),
        updatedAt: serverTimestamp(),
      });
      const msgId = newDocId(24);
      const msgPayload: Record<string, unknown> = {
        threadId,
        senderId: params.myUid,
        senderName: params.myName.trim().slice(0, 120) || "Resident",
        text: cleanText,
        createdAt: serverTimestamp(),
      };
      if (params.imageBase64 && params.imageBase64.length <= 350_000) {
        msgPayload.imageBase64 = params.imageBase64;
      }
      await setDoc(doc(threadRef, "messages", msgId), msgPayload);
      await this.sendNotification({
        recipientUid: params.peerUid,
        fromUid: params.myUid,
        fromName: params.myName,
        kind: "direct_message",
        title: `Direct Message from ${params.myName}`,
        body: (cleanText || "Sent an image").slice(0, 200),
        targetId: threadId,
      }).catch(() => {});
      return msgId;
    } catch (e) {
      logFirestoreError(e, OperationType.WRITE, path);
      throw e;
    }
  }

  subscribeAccessiblePods(currentUid: string, onData: (pods: PodRecord[]) => void): Unsubscribe {
    if (!isCloudUid(currentUid)) {
      onData([]);
      return () => {};
    }
    let pubList: PodRecord[] = [];
    let memberList: PodRecord[] = [];
    const emit = () => {
      const merged = new Map<string, PodRecord>();
      for (const p of memberList) merged.set(p.id, p);
      for (const p of pubList) merged.set(p.id, p);
      const sorted = Array.from(merged.values()).sort((a, b) =>
        compareRecordTimestamp(b.updatedAt ?? b.createdAt, a.updatedAt ?? a.createdAt)
      );
      onData(sorted);
    };
    const u1 = onSnapshot(
      query(collection(this.db, "pods"), where("visibility", "==", "public"), limit(50)),
      (snap) => {
        pubList = snap.docs.map(snapToPod).filter((p): p is PodRecord => p !== null);
        emit();
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, "pods(public)");
        pubList = [];
        emit();
      }
    );
    const u2 = onSnapshot(
      query(collection(this.db, "pods"), where("memberUids", "array-contains", currentUid), limit(50)),
      (snap) => {
        memberList = snap.docs.map(snapToPod).filter((p): p is PodRecord => p !== null);
        emit();
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, "pods(member)");
        memberList = [];
        emit();
      }
    );
    return () => {
      u1();
      u2();
    };
  }

  subscribePodMembers(podId: string, onData: (members: PodMemberRecord[]) => void): Unsubscribe {
    if (!podId) {
      onData([]);
      return () => {};
    }
    const path = `pods/${podId}/members`;
    return onSnapshot(
      query(collection(this.db, "pods", podId, "members"), limit(50)),
      (snap) => {
        onData(snap.docs.map(snapToPodMember).filter((m): m is PodMemberRecord => m !== null));
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, path);
        onData([]);
      }
    );
  }

  subscribePodMessages(podId: string, onData: (messages: PodMessageRecord[]) => void): Unsubscribe {
    if (!podId) {
      onData([]);
      return () => {};
    }
    const path = `pods/${podId}/messages`;
    return onSnapshot(
      query(collection(this.db, "pods", podId, "messages"), limit(100)),
      (snap) => {
        const list: PodMessageRecord[] = snap.docs
          .map((d) => {
            const data = d.data({ serverTimestamps: "estimate" });
            return {
              id: d.id,
              podId: String(data.podId ?? podId),
              senderId: String(data.senderId ?? ""),
              senderName: String(data.senderName ?? "Member"),
              text: String(data.text ?? ""),
              createdAt: timestampToRecord(data.createdAt),
            };
          })
          .sort((a, b) => compareRecordTimestamp(a.createdAt, b.createdAt));
        onData(list);
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, path);
        onData([]);
      }
    );
  }

  subscribePodResources(podId: string, onData: (res: PodResourceRecord[]) => void): Unsubscribe {
    if (!podId) {
      onData([]);
      return () => {};
    }
    const path = `pods/${podId}/resources`;
    return onSnapshot(
      query(collection(this.db, "pods", podId, "resources"), limit(60)),
      (snap) => {
        const list: PodResourceRecord[] = snap.docs
          .map((d) => {
            const data = d.data({ serverTimestamps: "estimate" });
            const kRaw = String(data.kind ?? "RESOURCE");
            const kind: PodResourceKind =
              kRaw === "EXPERIMENT" ||
              kRaw === "FINDING" ||
              kRaw === "ENDEAVOR" ||
              kRaw === "OPEN_POSITION"
                ? kRaw
                : "RESOURCE";
            const pRaw = String(data.provenanceState ?? "HYPOTHESIS");
            const prov: ProvenanceEvidenceState =
              pRaw === "SYMBOLIC_INTERPRETATION" ||
              pRaw === "DIRECT_OBSERVATION" ||
              pRaw === "VERIFIED_RESULT"
                ? pRaw
                : "HYPOTHESIS";
            return {
              id: d.id,
              podId: String(data.podId ?? podId),
              authorId: String(data.authorId ?? ""),
              authorName: String(data.authorName ?? "Member"),
              kind,
              title: String(data.title ?? ""),
              summary: String(data.summary ?? ""),
              provenanceState: prov,
              createdAt: timestampToRecord(data.createdAt),
            };
          })
          .sort((a, b) => compareRecordTimestamp(b.createdAt, a.createdAt));
        onData(list);
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, path);
        onData([]);
      }
    );
  }

  async createPod(params: {
    ownerProfile: ResidentProfile;
    name: string;
    purpose: string;
    focusDomain: string;
    visibility: "public" | "invite_only";
    neededSkills: string[];
    openPositions: string[];
  }): Promise<string> {
    const podId = newDocId(24);
    const path = `pods/${podId}`;
    const owner = params.ownerProfile;
    const pentaGates = owner.activatedGates.filter((g) => ALL_PENTA_GATES.has(g)).slice(0, 16);
    try {
      const podRef = doc(this.db, "pods", podId);
      await setDoc(podRef, {
        ownerUid: owner.userId,
        name: params.name.trim().slice(0, 120) || "Untitled Pod",
        purpose: params.purpose.trim().slice(0, 1200) || "Shared inquiry and collaborative craft",
        focusDomain: params.focusDomain.trim().slice(0, 100) || "Co-Research",
        visibility: params.visibility === "invite_only" ? "invite_only" : "public",
        neededSkills: params.neededSkills.map((s) => s.trim()).filter(Boolean).slice(0, 30),
        openPositions: params.openPositions.map((s) => s.trim()).filter(Boolean).slice(0, 20),
        pentaGatesCovered: pentaGates,
        memberUids: [owner.userId],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await setDoc(doc(podRef, "members", owner.userId), {
        uid: owner.userId,
        displayName: owner.displayName.trim().slice(0, 120) || "Founder",
        role: "owner",
        hdType: owner.hdType.slice(0, 64),
        skills: owner.skills.slice(0, 30),
        activatedGates: owner.activatedGates.slice(0, 64),
        joinedAt: serverTimestamp(),
      });
      return podId;
    } catch (e) {
      logFirestoreError(e, OperationType.CREATE, path);
      throw e;
    }
  }

  async joinPublicPod(pod: PodRecord, member: ResidentProfile): Promise<void> {
    const path = `pods/${pod.id}/members/${member.userId}`;
    try {
      const podRef = doc(this.db, "pods", pod.id);
      const nextMembers = Array.from(new Set([...pod.memberUids, member.userId])).slice(0, 50);
      await updateDoc(podRef, {
        memberUids: nextMembers,
        updatedAt: serverTimestamp(),
      });
      await setDoc(doc(podRef, "members", member.userId), {
        uid: member.userId,
        displayName: member.displayName.trim().slice(0, 120) || "Resident",
        role: "member",
        hdType: member.hdType.slice(0, 64),
        skills: member.skills.slice(0, 30),
        activatedGates: member.activatedGates.slice(0, 64),
        joinedAt: serverTimestamp(),
      });
      if (pod.ownerUid !== member.userId) {
        await this.sendNotification({
          recipientUid: pod.ownerUid,
          fromUid: member.userId,
          fromName: member.displayName || "Resident",
          kind: "pod_join",
          title: `Joined ${pod.name}`,
          body: `${member.displayName} joined your collaborative Pod.`,
          targetId: pod.id,
        }).catch(() => {});
      }
    } catch (e) {
      logFirestoreError(e, OperationType.UPDATE, path);
      throw e;
    }
  }

  async updatePodMemberRole(
    podId: string,
    member: PodMemberRecord,
    nextRole: PodRole
  ): Promise<void> {
    const path = `pods/${podId}/members/${member.uid}`;
    const safeRole = nextRole === "owner" ? "admin" : nextRole;
    try {
      await setDoc(doc(this.db, "pods", podId, "members", member.uid), {
        uid: member.uid,
        displayName: member.displayName.slice(0, 120) || "Resident",
        role: safeRole,
        hdType: member.hdType.slice(0, 64),
        skills: member.skills.slice(0, 30),
        activatedGates: member.activatedGates.slice(0, 64),
        joinedAt: serverTimestamp(),
      });
    } catch (e) {
      logFirestoreError(e, OperationType.UPDATE, path);
      throw e;
    }
  }

  async sendPodMessage(params: {
    podId: string;
    senderId: string;
    senderName: string;
    text: string;
  }): Promise<string> {
    const msgId = newDocId(24);
    const path = `pods/${params.podId}/messages/${msgId}`;
    try {
      await setDoc(doc(this.db, "pods", params.podId, "messages", msgId), {
        podId: params.podId,
        senderId: params.senderId,
        senderName: params.senderName.trim().slice(0, 120) || "Member",
        text: params.text.trim().slice(0, 2000) || "...",
        createdAt: serverTimestamp(),
      });
      return msgId;
    } catch (e) {
      logFirestoreError(e, OperationType.CREATE, path);
      throw e;
    }
  }

  async addPodResource(params: {
    podId: string;
    authorId: string;
    authorName: string;
    kind: PodResourceKind;
    title: string;
    summary: string;
    provenanceState: ProvenanceEvidenceState;
  }): Promise<string> {
    const resId = newDocId(24);
    const path = `pods/${params.podId}/resources/${resId}`;
    try {
      await setDoc(doc(this.db, "pods", params.podId, "resources", resId), {
        podId: params.podId,
        authorId: params.authorId,
        authorName: params.authorName.trim().slice(0, 120) || "Member",
        kind: params.kind,
        title: params.title.trim().slice(0, 200) || "Untitled",
        summary: params.summary.trim().slice(0, 4000) || "...",
        provenanceState: params.provenanceState,
        createdAt: serverTimestamp(),
      });
      return resId;
    } catch (e) {
      logFirestoreError(e, OperationType.CREATE, path);
      throw e;
    }
  }

  subscribeMyLifeVault(uid: string, onData: (entries: MyLifeVaultEntry[]) => void): Unsubscribe {
    if (!isCloudUid(uid)) {
      onData([]);
      return () => {};
    }
    const path = `users/${uid}/my_life`;
    return onSnapshot(
      query(collection(this.db, "users", uid, "my_life"), limit(100)),
      (snap) => {
        const list = snap.docs
          .map(snapToVaultEntry)
          .filter((e): e is MyLifeVaultEntry => e !== null)
          .sort((a, b) =>
            compareRecordTimestamp(b.updatedAt ?? b.createdAt, a.updatedAt ?? a.createdAt)
          );
        onData(list);
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, path);
        onData([]);
      }
    );
  }

  async upsertMyLifeVaultEntry(entry: MyLifeVaultEntry): Promise<string> {
    if (!isCloudUid(entry.userId)) {
      throw new Error("Google Sign-In required to save private vault records.");
    }
    const id = entry.id || newDocId(24);
    const path = `users/${entry.userId}/my_life/${id}`;
    try {
      const ref = doc(this.db, "users", entry.userId, "my_life", id);
      const existing = await getDoc(ref).catch(() => null);
      const createdAtVal = existing?.exists() ? existing.get("createdAt") : serverTimestamp();
      await setDoc(ref, {
        userId: entry.userId,
        layerKey: entry.layerKey.trim().slice(0, 64) || "philosophy",
        title: entry.title.trim().slice(0, 200) || "Untitled Reflection",
        content: entry.content.trim().slice(0, 12000) || "...",
        moodOrEnergy: entry.moodOrEnergy.trim().slice(0, 120),
        tags: entry.tags.map((t) => t.trim()).filter(Boolean).slice(0, 20),
        sharedToCircle: Boolean(entry.sharedToCircle),
        createdAt: createdAtVal,
        updatedAt: serverTimestamp(),
      });
      return id;
    } catch (e) {
      logFirestoreError(e, OperationType.WRITE, path);
      throw e;
    }
  }

  async deleteMyLifeVaultEntry(uid: string, entryId: string): Promise<void> {
    const path = `users/${uid}/my_life/${entryId}`;
    try {
      await deleteDoc(doc(this.db, "users", uid, "my_life", entryId));
    } catch (e) {
      logFirestoreError(e, OperationType.DELETE, path);
      throw e;
    }
  }

  subscribeNotifications(uid: string, onData: (items: InAppNotification[]) => void): Unsubscribe {
    if (!isCloudUid(uid)) {
      onData([]);
      return () => {};
    }
    const path = `users/${uid}/notifications`;
    return onSnapshot(
      query(collection(this.db, "users", uid, "notifications"), limit(50)),
      (snap) => {
        const list: InAppNotification[] = snap.docs
          .map((d) => {
            const data = d.data({ serverTimestamps: "estimate" });
            return {
              id: d.id,
              recipientUid: String(data.recipientUid ?? uid),
              fromUid: String(data.fromUid ?? ""),
              fromName: String(data.fromName ?? "Resident"),
              kind: String(data.kind ?? "resonance"),
              title: String(data.title ?? ""),
              body: String(data.body ?? ""),
              targetId: String(data.targetId ?? ""),
              read: Boolean(data.read),
              createdAt: timestampToRecord(data.createdAt),
            };
          })
          .sort((a, b) => compareRecordTimestamp(b.createdAt, a.createdAt));
        onData(list);
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, path);
        onData([]);
      }
    );
  }

  async sendNotification(params: {
    recipientUid: string;
    fromUid: string;
    fromName: string;
    kind: string;
    title: string;
    body: string;
    targetId: string;
  }): Promise<void> {
    const notifId = `notif_${newDocId(16)}`;
    await setDoc(doc(this.db, "users", params.recipientUid, "notifications", notifId), {
      recipientUid: params.recipientUid,
      fromUid: params.fromUid,
      fromName: params.fromName.trim().slice(0, 120) || "Resident",
      kind: params.kind.slice(0, 64),
      title: params.title.trim().slice(0, 200) || "Update",
      body: params.body.trim().slice(0, 600),
      targetId: params.targetId.slice(0, 160),
      read: false,
      createdAt: serverTimestamp(),
    });
  }

  async markNotificationRead(uid: string, notificationId: string): Promise<void> {
    const path = `users/${uid}/notifications/${notificationId}`;
    try {
      await updateDoc(doc(this.db, "users", uid, "notifications", notificationId), {
        read: true,
      });
    } catch (e) {
      logFirestoreError(e, OperationType.UPDATE, path);
    }
  }

  subscribeBlockedUids(uid: string, onData: (blocked: Set<string>) => void): Unsubscribe {
    if (!isCloudUid(uid)) {
      onData(new Set());
      return () => {};
    }
    const path = `users/${uid}/blocks`;
    return onSnapshot(
      query(collection(this.db, "users", uid, "blocks"), limit(100)),
      (snap) => {
        onData(new Set(snap.docs.map((d) => d.id)));
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, path);
        onData(new Set());
      }
    );
  }

  async blockResident(uid: string, blockedUid: string, reason = "Hidden by resident"): Promise<void> {
    const path = `users/${uid}/blocks/${blockedUid}`;
    try {
      await setDoc(doc(this.db, "users", uid, "blocks", blockedUid), {
        blockerUid: uid,
        blockedUid,
        reason: reason.slice(0, 300),
        createdAt: serverTimestamp(),
      });
    } catch (e) {
      logFirestoreError(e, OperationType.WRITE, path);
      throw e;
    }
  }

  async submitReport(
    reporterUid: string,
    targetType: "post" | "resident" | "message" | "pod",
    targetId: string,
    reason: string
  ): Promise<void> {
    const reportId = `rep_${newDocId(16)}`;
    const path = `reports/${reportId}`;
    try {
      await setDoc(doc(this.db, "reports", reportId), {
        reporterUid,
        targetType,
        targetId: targetId.slice(0, 160),
        reason: reason.trim().slice(0, 600) || "Reported by resident",
        createdAt: serverTimestamp(),
      });
    } catch (e) {
      logFirestoreError(e, OperationType.CREATE, path);
      throw e;
    }
  }
}
