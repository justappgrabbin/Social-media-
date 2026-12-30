import type {
  OpportunityItem,
  OpportunityStage,
  SocialChatMessage,
  SocialCommentEntry,
  SocialPostEntry,
  SocialReactionKind,
  SocialStoryEntry,
} from "../types/models";
import { newDocId } from "./config";

const STORAGE_KEY = "hd_opportunity_and_social_store_v1";

export interface OpportunityAndSocialSnapshot {
  opportunities: OpportunityItem[];
  stories: SocialStoryEntry[];
  posts: SocialPostEntry[];
  chatMessages: SocialChatMessage[];
}

function emptySnapshot(): OpportunityAndSocialSnapshot {
  return {
    opportunities: [],
    stories: [],
    posts: [],
    chatMessages: [],
  };
}

class OpportunityAndSocialStoreImpl {
  private snapshot: OpportunityAndSocialSnapshot;
  private listeners = new Set<() => void>();

  constructor() {
    this.snapshot = this.load();
  }

  private load(): OpportunityAndSocialSnapshot {
    try {
      const raw = typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return emptySnapshot();
      const parsed = JSON.parse(raw) as Partial<OpportunityAndSocialSnapshot>;
      return {
        opportunities: Array.isArray(parsed.opportunities) ? parsed.opportunities : [],
        stories: Array.isArray(parsed.stories) ? parsed.stories : [],
        posts: Array.isArray(parsed.posts) ? parsed.posts : [],
        chatMessages: Array.isArray(parsed.chatMessages) ? parsed.chatMessages : [],
      };
    } catch {
      return emptySnapshot();
    }
  }

  private persist(): void {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.snapshot));
      }
    } catch {
      // Ignore quota issues
    }
  }

  private mutate(updater: (prev: OpportunityAndSocialSnapshot) => OpportunityAndSocialSnapshot): void {
    this.snapshot = updater(this.snapshot);
    this.persist();
    for (const l of this.listeners) l();
  }

  getSnapshot(): OpportunityAndSocialSnapshot {
    return this.snapshot;
  }

  subscribe(listener: (snap: OpportunityAndSocialSnapshot) => void): () => void {
    const wrapped = () => listener(this.snapshot);
    this.listeners.add(wrapped);
    listener(this.snapshot);
    return () => {
      this.listeners.delete(wrapped);
    };
  }

  addOrUpdateOpportunity(item: OpportunityItem): void {
    this.mutate((snap) => ({
      ...snap,
      opportunities: [item, ...snap.opportunities.filter((o) => o.id !== item.id)],
    }));
  }

  seedOpportunitiesIfEmpty(items: OpportunityItem[]): void {
    if (items.length === 0) return;
    this.mutate((snap) =>
      snap.opportunities.length > 0 ? snap : { ...snap, opportunities: items }
    );
  }

  updateOpportunityStage(id: StringOrId, stage: OpportunityStage): void {
    this.mutate((snap) => ({
      ...snap,
      opportunities: snap.opportunities.map((o) => (o.id === id ? { ...o, stage } : o)),
    }));
  }

  deleteOpportunity(id: string): void {
    this.mutate((snap) => ({
      ...snap,
      opportunities: snap.opportunities.filter((o) => o.id !== id),
    }));
  }

  addStory(story: Omit<SocialStoryEntry, "id" | "createdAtMs"> & { id?: string; createdAtMs?: number }): void {
    const full: SocialStoryEntry = {
      ...story,
      id: story.id ?? newDocId(16),
      createdAtMs: story.createdAtMs ?? Date.now(),
    };
    this.mutate((snap) => ({
      ...snap,
      stories: [full, ...snap.stories],
    }));
  }

  markStoryViewed(id: string): void {
    this.mutate((snap) => ({
      ...snap,
      stories: snap.stories.map((s) => (s.id === id ? { ...s, viewedByUser: true } : s)),
    }));
  }

  addPost(
    post: Omit<SocialPostEntry, "id" | "createdAtMs" | "reactionCounts" | "comments"> & {
      id?: string;
      createdAtMs?: number;
    }
  ): void {
    const full: SocialPostEntry = {
      ...post,
      id: post.id ?? newDocId(16),
      reactionCounts: {},
      userReaction: null,
      comments: [],
      createdAtMs: post.createdAtMs ?? Date.now(),
    };
    this.mutate((snap) => ({
      ...snap,
      posts: [full, ...snap.posts],
    }));
  }

  togglePostReaction(postId: string, reaction: SocialReactionKind): void {
    this.mutate((snap) => ({
      ...snap,
      posts: snap.posts.map((post) => {
        if (post.id !== postId) return post;
        const counts = { ...post.reactionCounts };
        const prev = post.userReaction;
        if (prev) {
          const nextVal = Math.max(0, (counts[prev] ?? 1) - 1);
          if (nextVal === 0) delete counts[prev];
          else counts[prev] = nextVal;
        }
        const nextUser = prev === reaction ? null : reaction;
        if (nextUser) {
          counts[nextUser] = (counts[nextUser] ?? 0) + 1;
        }
        return { ...post, reactionCounts: counts, userReaction: nextUser };
      }),
    }));
  }

  addComment(postId: string, authorName: string, text: string): void {
    const clean = text.trim();
    if (!clean) return;
    const comment: SocialCommentEntry = {
      id: newDocId(16),
      authorName: authorName.trim() || "You",
      text: clean.slice(0, 600),
      createdAtMs: Date.now(),
    };
    this.mutate((snap) => ({
      ...snap,
      posts: snap.posts.map((p) =>
        p.id === postId ? { ...p, comments: [...p.comments, comment] } : p
      ),
    }));
  }

  sendChatMessage(
    threadId: string,
    senderName: string,
    isMine: boolean,
    text: string,
    imageUri?: string | null
  ): void {
    const clean = text.trim();
    if (!clean && !imageUri) return;
    const msg: SocialChatMessage = {
      id: newDocId(16),
      threadId,
      senderName: senderName.trim() || "Member",
      isMine,
      text: clean.slice(0, 1500),
      imageUri: imageUri ?? null,
      createdAtMs: Date.now(),
    };
    this.mutate((snap) => ({
      ...snap,
      chatMessages: [...snap.chatMessages, msg],
    }));
  }
}

type StringOrId = string;

export const OpportunityAndSocialStore = new OpportunityAndSocialStoreImpl();
