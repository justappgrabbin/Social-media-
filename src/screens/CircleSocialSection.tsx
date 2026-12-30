import React, { useEffect, useState } from "react";
import {
  ImagePlus,
  MessageCircle,
  Plus,
  Send,
  ShieldAlert,
  Sparkles,
  Users,
} from "lucide-react";
import {
  type ChannelMessageRecord,
  type CloudCommentRecord,
  type CloudPostRecord,
  type CloudStoryRecord,
  type DmMessageRecord,
  type ProvenanceEvidenceState,
  type SocialReactionKind,
} from "../types/models";
import { compressImageFileToBase64, decodeMediaSrc } from "../firebase/mediaHelper";
import {
  OpportunityAndSocialStore,
  type OpportunityAndSocialSnapshot,
} from "../firebase/opportunityAndSocialStore";
import { useAppState } from "../hooks/useAppState";

const REACTIONS: Array<[SocialReactionKind, string, string]> = [
  ["SPARK", "✦", "Spark"],
  ["RESONATE", "◈", "Resonate"],
  ["INSIGHT", "△", "Insight"],
  ["CELEBRATE", "🎉", "Celebrate"],
];

const PUBLIC_CHANNELS = [
  { id: "sacral_field", title: "Sacral & Life-Force" },
  { id: "projectors_circle", title: "Projector Invitation Lounge" },
  { id: "ephemeris_notes", title: "Ephemeris & Transits" },
  { id: "gene_keys_contemplation", title: "Gene Keys & I Ching" },
];

interface CircleSocialSectionProps {
  forcedSubTab?: "FEED" | "CHANNELS" | "DMS";
  hideSubNav?: boolean;
}

export const CircleSocialSection: React.FC<CircleSocialSectionProps> = ({
  forcedSubTab,
  hideSubNav = false,
}) => {
  const {
    socialAndPodsRepo,
    currentUserId,
    isSignedInUser,
    ownResidentProfile,
    discoverableResidents,
    activeFrameChart,
    blockedUids,
    blockResident,
    reportContent,
    showMessage,
  } = useAppState();

  const [subTab, setSubTab] = useState<"FEED" | "CHANNELS" | "DMS">("FEED");
  const activeSubTab = forcedSubTab ?? subTab;
  const [localSnap, setLocalSnap] = useState<OpportunityAndSocialSnapshot>(() =>
    OpportunityAndSocialStore.getSnapshot()
  );
  const [cloudPosts, setCloudPosts] = useState<CloudPostRecord[]>([]);
  const [cloudStories, setCloudStories] = useState<CloudStoryRecord[]>([]);
  const [activeStory, setActiveStory] = useState<CloudStoryRecord | null>(null);

  // Post composer
  const [postText, setPostText] = useState("");
  const [postTag, setPostTag] = useState("Field Reflection");
  const [postVisibility, setPostVisibility] = useState<"public" | "private">("public");
  const [postProvenance, setPostProvenance] =
    useState<ProvenanceEvidenceState>("SYMBOLIC_INTERPRETATION");
  const [postImageB64, setPostImageB64] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);

  // Story composer toggle
  const [showStoryComposer, setShowStoryComposer] = useState(false);
  const [storyHeadline, setStoryHeadline] = useState("");
  const [storyBody, setStoryBody] = useState("");

  // Comment thread drawer
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [cloudComments, setCloudComments] = useState<CloudCommentRecord[]>([]);
  const [commentDraft, setCommentDraft] = useState("");

  // Channels & DM
  const [selectedChannelId, setSelectedChannelId] = useState(PUBLIC_CHANNELS[0].id);
  const [channelMsgs, setChannelMsgs] = useState<ChannelMessageRecord[]>([]);
  const [channelDraft, setChannelDraft] = useState("");

  const [selectedPeerUid, setSelectedPeerUid] = useState<string | null>(null);
  const [dmMsgs, setDmMsgs] = useState<DmMessageRecord[]>([]);
  const [dmDraft, setDmDraft] = useState("");

  useEffect(() => OpportunityAndSocialStore.subscribe(setLocalSnap), []);

  useEffect(() => {
    if (!socialAndPodsRepo) return;
    const u1 = socialAndPodsRepo.subscribeCircleFeed(currentUserId, setCloudPosts);
    const u2 = socialAndPodsRepo.subscribeStories(currentUserId, setCloudStories);
    return () => {
      u1();
      u2();
    };
  }, [socialAndPodsRepo, currentUserId]);

  useEffect(() => {
    if (!socialAndPodsRepo || !expandedPostId) {
      setCloudComments([]);
      return;
    }
    return socialAndPodsRepo.subscribeComments(expandedPostId, setCloudComments);
  }, [socialAndPodsRepo, expandedPostId]);

  useEffect(() => {
    if (!socialAndPodsRepo) return;
    return socialAndPodsRepo.subscribeChannelMessages(selectedChannelId, setChannelMsgs);
  }, [socialAndPodsRepo, selectedChannelId]);

  useEffect(() => {
    if (!socialAndPodsRepo || !selectedPeerUid) {
      setDmMsgs([]);
      return;
    }
    return socialAndPodsRepo.subscribeDmMessages(currentUserId, selectedPeerUid, setDmMsgs);
  }, [socialAndPodsRepo, currentUserId, selectedPeerUid]);

  const myDisplayName =
    ownResidentProfile?.displayName || activeFrameChart?.input.name || "Explorer";
  const myBadge = activeFrameChart
    ? `${activeFrameChart.hdType.name} · ${activeFrameChart.profile.code}`
    : "Resident";

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const b64 = await compressImageFileToBase64(file);
      setPostImageB64(b64);
    } catch {
      showMessage("Could not process image file.");
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = postText.trim();
    if (!clean) return;
    setPosting(true);
    try {
      if (socialAndPodsRepo && isSignedInUser) {
        await socialAndPodsRepo.createPost({
          authorId: currentUserId,
          authorName: myDisplayName,
          authorBadge: myBadge,
          authorAvatarBase64: ownResidentProfile?.avatarBase64 ?? null,
          tag: postTag,
          bodyText: clean,
          imageBase64: postImageB64,
          visibility: postVisibility,
          provenanceState: postProvenance,
        });
      } else {
        OpportunityAndSocialStore.addPost({
          authorChartId: currentUserId,
          authorName: myDisplayName,
          authorBadge: myBadge,
          tag: postTag,
          bodyText: clean,
          imageUri: postImageB64,
          userReaction: null,
        });
      }
      setPostText("");
      setPostImageB64(null);
      showMessage(postVisibility === "private" ? "Saved to Private Vault" : "Shared with Circle");
    } catch {
      showMessage("Failed to publish post.");
    } finally {
      setPosting(false);
    }
  };

  const handleCreateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyHeadline.trim() && !storyBody.trim()) return;
    if (socialAndPodsRepo && isSignedInUser) {
      await socialAndPodsRepo.createStory({
        authorId: currentUserId,
        authorName: myDisplayName,
        authorBadge: myBadge,
        headline: storyHeadline.trim() || "Daily Pulse",
        bodyText: storyBody.trim() || "...",
        ringSegments: Math.max(1, activeFrameChart?.definedCenters.size ?? 3),
        visibility: "public",
      });
    } else {
      OpportunityAndSocialStore.addStory({
        authorChartId: currentUserId,
        authorName: myDisplayName,
        authorBadge: myBadge,
        headline: storyHeadline.trim() || "Daily Pulse",
        bodyText: storyBody.trim() || "...",
        ringSegments: Math.max(1, activeFrameChart?.definedCenters.size ?? 3),
        viewedByUser: false,
      });
    }
    setStoryHeadline("");
    setStoryBody("");
    setShowStoryComposer(false);
    showMessage("Story pulse published");
  };

  const visibleCloudPosts = cloudPosts.filter((p) => !blockedUids.has(p.authorId));

  return (
    <div className="space-y-4">
      {/* Sub-navigation */}
      {!hideSubNav && (
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap w-full sm:w-auto pb-0.5 sm:pb-0">
            {(
              [
                ["FEED", "Circle Feed & Stories"],
                ["CHANNELS", "Public Channels"],
                ["DMS", "Direct Messages"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSubTab(id)}
                className={`shrink-0 whitespace-nowrap rounded-xl border px-3 py-2 sm:py-1.5 text-xs font-medium cursor-pointer transition ${
                  activeSubTab === id
                    ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                    : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="text-[11px] font-mono text-[var(--muted)]">
            {isSignedInUser ? "Cloud Circle Sync Active" : "Local Offline Journal Mode"}
          </span>
        </div>
      )}

      {activeSubTab === "FEED" && (
        <div className="space-y-4">
          {/* Stories Strip */}
          <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Daily Aura Stories
              </span>
              <button
                type="button"
                onClick={() => setShowStoryComposer((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-2.5 py-1 text-xs text-[var(--primary)] hover:border-[var(--primary)] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Pulse
              </button>
            </div>

            {showStoryComposer && (
              <form onSubmit={handleCreateStory} className="mb-3 space-y-2 rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3">
                <input
                  type="text"
                  placeholder="Headline (e.g., Waiting out my Emotional Wave)"
                  value={storyHeadline}
                  onChange={(e) => setStoryHeadline(e.target.value)}
                  className="w-full rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--ink)] outline-none"
                />
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="What happened in your body today?"
                    value={storyBody}
                    onChange={(e) => setStoryBody(e.target.value)}
                    className="w-full sm:flex-1 min-w-0 rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--ink)] outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-[var(--primary)] px-3 py-2 sm:py-1.5 text-xs font-semibold text-[var(--on-primary)] cursor-pointer shrink-0"
                  >
                    Post
                  </button>
                </div>
              </form>
            )}

            <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
              {isSignedInUser ? (
                cloudStories.length === 0 ? (
                  <p className="text-xs text-[var(--muted)]">No cloud stories yet — post the first daily pulse.</p>
                ) : (
                  cloudStories.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setActiveStory(st)}
                      className="shrink-0 min-w-[155px] max-w-[220px] rounded-xl border border-[var(--primary)]/40 bg-[var(--surface-low)] p-3 text-left hover:border-[var(--primary)] cursor-pointer"
                    >
                      <div className="text-[11px] font-semibold text-[var(--primary)] truncate">
                        {st.authorName}
                      </div>
                      <div className="mt-0.5 text-xs font-medium text-[var(--ink)] truncate">{st.headline}</div>
                      <div className="mt-0.5 text-[10px] text-[var(--muted)] truncate">{st.authorBadge}</div>
                    </button>
                  ))
                )
              ) : localSnap.stories.length === 0 ? (
                <p className="text-xs text-[var(--muted)]">No local pulses yet — add one above.</p>
              ) : (
                localSnap.stories.map((st) => (
                  <div
                    key={st.id}
                    className="shrink-0 min-w-[160px] max-w-[220px] rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3"
                  >
                    <div className="text-[11px] font-semibold text-[var(--primary)] truncate">{st.headline}</div>
                    <div className="mt-1 text-xs text-[var(--ink)] line-clamp-2 break-words">{st.bodyText}</div>
                  </div>
                ))
              )}
            </div>

            {activeStory && (
              <div className="mt-3 rounded-xl border border-[var(--primary)]/40 bg-[var(--surface-low)] p-3.5 text-xs min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--primary)]">
                    {activeStory.authorName} · {activeStory.headline}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveStory(null)}
                    className="text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
                <p className="mt-1.5 text-[var(--ink)]">{activeStory.bodyText}</p>
              </div>
            )}
          </div>

          {/* Post Composer */}
          <form
            onSubmit={handleCreatePost}
            className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-4 space-y-3"
          >
            <textarea
              rows={3}
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              placeholder="Share a deconditioning observation, transit check, or private journal note..."
              className="w-full rounded-xl border border-[var(--divider)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]"
            />
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2">
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto">
                <select
                  value={postTag}
                  onChange={(e) => setPostTag(e.target.value)}
                  className="min-w-0 rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] px-2.5 py-2 sm:py-1.5 text-xs text-[var(--ink)]"
                >
                  <option>Field Reflection</option>
                  <option>Authority Trial</option>
                  <option>Transit Weather</option>
                  <option>Gene Keys Contemplation</option>
                </select>
                <select
                  value={postProvenance}
                  onChange={(e) => setPostProvenance(e.target.value as ProvenanceEvidenceState)}
                  className="min-w-0 rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] px-2.5 py-2 sm:py-1.5 text-xs text-[var(--ink)]"
                >
                  <option value="SYMBOLIC_INTERPRETATION">Symbolic Reading</option>
                  <option value="DIRECT_OBSERVATION">Direct Observation</option>
                  <option value="HYPOTHESIS">Testable Hypothesis</option>
                  <option value="VERIFIED_RESULT">Verified Result</option>
                </select>
                <select
                  value={postVisibility}
                  onChange={(e) => setPostVisibility(e.target.value as "public" | "private")}
                  className="min-w-0 rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] px-2.5 py-2 sm:py-1.5 text-xs text-[var(--ink)]"
                >
                  <option value="public">Circle Public</option>
                  <option value="private">Private Only</option>
                </select>
                <label className="inline-flex items-center justify-center sm:justify-start gap-1 rounded-lg border border-[var(--divider)] bg-[var(--surface-low)] px-2.5 py-2 sm:py-1.5 text-xs text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer">
                  <ImagePlus className="h-3.5 w-3.5 shrink-0" />
                  <span>{postImageB64 ? "Attached" : "Photo"}</span>
                  <input type="file" accept="image/*" onChange={handleImagePick} className="hidden" />
                </label>
              </div>
              <button
                type="submit"
                disabled={posting || !postText.trim()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2 sm:py-1.5 text-xs font-semibold text-[var(--on-primary)] hover:opacity-90 disabled:opacity-50 cursor-pointer w-full sm:w-auto shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
                {posting ? "Posting..." : "Publish"}
              </button>
            </div>
          </form>

          {/* Feed Stream */}
          {isSignedInUser ? (
            <div className="space-y-3">
              {visibleCloudPosts.length === 0 ? (
                <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-6 text-center text-xs text-[var(--muted)]">
                  No posts in your Circle yet. Share your first field observation above.
                </div>
              ) : (
                visibleCloudPosts.map((post) => {
                  const counts: Record<string, number> = {};
                  for (const r of Object.values(post.reactionMap)) {
                    counts[r] = (counts[r] ?? 0) + 1;
                  }
                  const myReaction = post.reactionMap[currentUserId] ?? null;
                  const imgSrc = decodeMediaSrc(post.imageBase64);
                  const isExpanded = expandedPostId === post.id;

                  return (
                    <article
                      key={post.id}
                      className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 space-y-3 min-w-0"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-semibold text-[var(--ink)] break-words">
                              {post.authorName}
                            </span>
                            <span className="rounded-md bg-[var(--surface-low)] px-2 py-0.5 font-mono text-[10px] text-[var(--primary)]">
                              {post.authorBadge}
                            </span>
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--muted)]">
                            <span>#{post.tag}</span>
                            <span>·</span>
                            <span className="text-[var(--secondary)]">{post.provenanceState.replace(/_/g, " ")}</span>
                            {post.visibility === "private" && <span>· 🔒 Private</span>}
                          </div>
                        </div>

                        {post.authorId !== currentUserId && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => void reportContent("post", post.id, "Reported from Circle feed")}
                              className="rounded-lg p-1 text-[var(--muted)] hover:text-amber-300 cursor-pointer"
                              title="Report post"
                            >
                              <ShieldAlert className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void blockResident(post.authorId, "Hidden from feed")}
                              className="rounded-lg px-2 py-0.5 text-[10px] text-[var(--muted)] hover:text-red-300 cursor-pointer"
                            >
                              Mute
                            </button>
                          </div>
                        )}
                      </div>

                      <p className="text-sm leading-relaxed text-[var(--ink)] whitespace-pre-wrap break-words">
                        {post.bodyText}
                      </p>

                      {imgSrc && (
                        <img
                          src={imgSrc}
                          alt="Post attachment"
                          className="max-h-64 w-full sm:w-auto rounded-xl border border-[var(--divider)] object-cover"
                        />
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex flex-wrap gap-1.5">
                          {REACTIONS.map(([kind, icon, label]) => (
                            <button
                              key={kind}
                              type="button"
                              onClick={() =>
                                void socialAndPodsRepo?.togglePostReaction(post.id, currentUserId, kind)
                              }
                              className={`rounded-lg border px-2.5 py-1 text-xs cursor-pointer transition ${
                                myReaction === kind
                                  ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                                  : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)] hover:text-[var(--ink)]"
                              }`}
                            >
                              {icon} {label} {counts[kind] ? `(${counts[kind]})` : ""}
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => setExpandedPostId(isExpanded ? null : post.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--divider)] px-2.5 py-1 text-xs text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Comments ({post.commentCount})
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="space-y-2 border-t border-[var(--divider)] pt-3">
                          {cloudComments.map((c) => (
                            <div key={c.id} className="rounded-lg bg-[var(--surface-low)] px-3 py-2 text-xs break-words">
                              <span className="font-semibold text-[var(--primary)]">{c.authorName}: </span>
                              <span className="text-[var(--ink)]">{c.text}</span>
                            </div>
                          ))}
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={commentDraft}
                              onChange={(e) => setCommentDraft(e.target.value)}
                              placeholder="Write a respectful reply..."
                              className="flex-1 min-w-0 rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--ink)] outline-none"
                            />
                            <button
                              type="button"
                              onClick={async () => {
                                if (!commentDraft.trim()) return;
                                await socialAndPodsRepo?.addComment({
                                  postId: post.id,
                                  postAuthorId: post.authorId,
                                  authorId: currentUserId,
                                  authorName: myDisplayName,
                                  text: commentDraft,
                                });
                                setCommentDraft("");
                              }}
                              className="rounded-lg bg-[var(--primary)] px-3 py-1.5 text-xs font-semibold text-[var(--on-primary)] cursor-pointer shrink-0"
                            >
                              Reply
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {localSnap.posts.length === 0 ? (
                <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-6 text-center text-xs text-[var(--muted)]">
                  Your local journal stream is empty. Write an observation above or sign in with Google to join Cloud Circle.
                </div>
              ) : (
                localSnap.posts.map((post) => (
                  <article
                    key={post.id}
                    className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 space-y-2.5 min-w-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-sm font-semibold text-[var(--ink)] break-words">{post.authorName}</span>
                      <span className="font-mono text-[11px] text-[var(--primary)]">{post.tag}</span>
                    </div>
                    <p className="text-sm text-[var(--ink)] break-words whitespace-pre-wrap">{post.bodyText}</p>
                    {decodeMediaSrc(post.imageUri) && (
                      <img
                        src={decodeMediaSrc(post.imageUri)!}
                        alt="Local attachment"
                        className="max-h-56 w-full sm:w-auto rounded-xl border border-[var(--divider)] object-cover"
                      />
                    )}
                    <div className="flex flex-wrap gap-1.5">
                      {REACTIONS.map(([kind, icon, label]) => (
                        <button
                          key={kind}
                          type="button"
                          onClick={() => OpportunityAndSocialStore.togglePostReaction(post.id, kind)}
                          className={`rounded-lg border px-2 py-1 text-xs cursor-pointer ${
                            post.userReaction === kind
                              ? "border-[var(--primary)] bg-[var(--primary-container)] text-[var(--on-primary-container)]"
                              : "border-[var(--divider)] bg-[var(--surface-low)] text-[var(--muted)]"
                          }`}
                        >
                          {icon} {label}{" "}
                          {post.reactionCounts[kind] ? `(${post.reactionCounts[kind]})` : ""}
                        </button>
                      ))}
                    </div>
                  </article>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {activeSubTab === "CHANNELS" && (
        <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-4">
          <div className="space-y-2 rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-3 min-w-0">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] px-1 sm:px-2">
              Topic Channels
            </span>
            <div className="flex md:flex-col gap-1.5 overflow-x-auto no-scrollbar md:overflow-visible pb-0.5 md:pb-0">
              {PUBLIC_CHANNELS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedChannelId(ch.id)}
                  className={`shrink-0 whitespace-nowrap md:whitespace-normal md:w-full rounded-xl px-3 py-2 text-left text-xs transition cursor-pointer ${
                    selectedChannelId === ch.id
                      ? "bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                      : "text-[var(--muted)] hover:bg-[var(--surface-low)] hover:text-[var(--ink)]"
                  }`}
                >
                  # {ch.title}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 min-h-[300px] sm:min-h-[340px] min-w-0">
            <div className="flex-1 space-y-2.5 overflow-y-auto max-h-80 pr-1">
              {!isSignedInUser ? (
                <p className="text-xs text-[var(--muted)]">
                  Sign in with Google to participate in live topic channels with residents.
                </p>
              ) : channelMsgs.length === 0 ? (
                <p className="text-xs text-[var(--muted)]">No messages yet in this channel.</p>
              ) : (
                channelMsgs.map((m) => (
                  <div key={m.id} className="rounded-xl bg-[var(--surface-low)] px-3 py-2 text-xs break-words">
                    <span className="font-semibold text-[var(--primary)]">{m.senderName}: </span>
                    <span className="text-[var(--ink)]">{m.text}</span>
                  </div>
                ))
              )}
            </div>
            {isSignedInUser && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!channelDraft.trim()) return;
                  await socialAndPodsRepo?.sendChannelMessage({
                    channelId: selectedChannelId,
                    senderId: currentUserId,
                    senderName: myDisplayName,
                    text: channelDraft,
                  });
                  setChannelDraft("");
                }}
                className="mt-3 flex gap-2 border-t border-[var(--divider)] pt-3"
              >
                <input
                  type="text"
                  value={channelDraft}
                  onChange={(e) => setChannelDraft(e.target.value)}
                  placeholder="Message channel..."
                  className="flex-1 min-w-0 rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--on-primary)] cursor-pointer shrink-0"
                >
                  Send
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {activeSubTab === "DMS" && (
        <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-4">
          <div className="space-y-2 rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-3 min-w-0">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] px-1 sm:px-2">
              <Users className="h-3.5 w-3.5 shrink-0" />
              Residents Directory
            </span>
            {discoverableResidents.filter((r) => r.userId !== currentUserId && !blockedUids.has(r.userId))
              .length === 0 ? (
              <p className="px-2 text-xs text-[var(--muted)]">
                {isSignedInUser
                  ? "No discoverable residents online yet."
                  : "Sign in with Google to unlock 1-on-1 encrypted resident DMs."}
              </p>
            ) : (
              <div className="flex md:flex-col gap-1.5 overflow-x-auto no-scrollbar md:overflow-visible pb-0.5 md:pb-0">
                {discoverableResidents
                  .filter((r) => r.userId !== currentUserId && !blockedUids.has(r.userId))
                  .map((r) => (
                    <button
                      key={r.userId}
                      type="button"
                      onClick={() => setSelectedPeerUid(r.userId)}
                      className={`shrink-0 md:shrink md:w-full rounded-xl px-3 py-2 text-left text-xs cursor-pointer transition ${
                        selectedPeerUid === r.userId
                          ? "bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                          : "hover:bg-[var(--surface-low)] text-[var(--ink)]"
                      }`}
                    >
                      <div className="truncate">{r.displayName}</div>
                      <div className="text-[10px] text-[var(--muted)] truncate">
                        {r.hdType} · {r.profileCode}
                      </div>
                    </button>
                  ))}
              </div>
            )}
          </div>

          <div className="flex flex-col rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-4 min-h-[280px] sm:min-h-[320px] min-w-0">
            {!selectedPeerUid ? (
              <div className="flex flex-1 flex-col items-center justify-center text-center text-xs text-[var(--muted)]">
                <Sparkles className="h-6 w-6 text-[var(--primary)] mb-2" />
                Select a resident to open a 1-on-1 aura dialogue.
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-2 overflow-y-auto max-h-72 pr-1">
                  {dmMsgs.map((m) => (
                    <div
                      key={m.id}
                      className={`rounded-xl px-3 py-2 text-xs max-w-[88%] break-words ${
                        m.senderId === currentUserId
                          ? "ml-auto bg-[var(--primary-container)] text-[var(--on-primary-container)]"
                          : "bg-[var(--surface-low)] text-[var(--ink)]"
                      }`}
                    >
                      <div className="font-semibold text-[10px] opacity-80">{m.senderName}</div>
                      <div>{m.text}</div>
                    </div>
                  ))}
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!dmDraft.trim() || !selectedPeerUid) return;
                    const peer = discoverableResidents.find((r) => r.userId === selectedPeerUid);
                    await socialAndPodsRepo?.sendDmMessage({
                      myUid: currentUserId,
                      myName: myDisplayName,
                      peerUid: selectedPeerUid,
                      peerName: peer?.displayName ?? "Resident",
                      text: dmDraft,
                    });
                    setDmDraft("");
                  }}
                  className="mt-3 flex gap-2 border-t border-[var(--divider)] pt-3"
                >
                  <input
                    type="text"
                    value={dmDraft}
                    onChange={(e) => setDmDraft(e.target.value)}
                    placeholder="Write direct message..."
                    className="flex-1 min-w-0 rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--on-primary)] cursor-pointer shrink-0"
                  >
                    Send
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
