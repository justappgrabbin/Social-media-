import React, { useEffect, useState } from "react";
import { ImagePlus, Plus, Shield, Sparkles, UserCheck, Users } from "lucide-react";
import type {
  PodMemberRecord,
  PodMessageRecord,
  PodRecord,
  PodResourceRecord,
} from "../types/models";
import { compressImageFileToBase64, decodeMediaSrc } from "../firebase/mediaHelper";
import { useAppState } from "../hooks/useAppState";

const ALL_PENTA_GATES = [1, 2, 5, 7, 8, 13, 14, 15, 29, 31, 33, 46];

export const PodsAndResidentSection: React.FC = () => {
  const {
    isSignedInUser,
    currentUserId,
    activeFrameChart,
    ownResidentProfile,
    discoverableResidents,
    publicPods,
    myPods,
    socialAndPodsRepo,
    saveFullResidentIdentity,
    showMessage,
  } = useAppState();

  // Resident Identity Form
  const [displayName, setDisplayName] = useState(
    ownResidentProfile?.displayName || activeFrameChart?.input.name || "Explorer"
  );
  const [city, setCity] = useState(ownResidentProfile?.locationCity || "San Francisco, CA");
  const [interestsCsv, setInterestsCsv] = useState(
    ownResidentProfile?.interests.join(", ") || "Systems Architecture, Ephemeris, Somatic Study"
  );
  const [skillsCsv, setSkillsCsv] = useState(
    ownResidentProfile?.skills.join(", ") || "Research, Facilitation, Synthesis"
  );
  const [goals, setGoals] = useState(ownResidentProfile?.goalsAndDreams || "");
  const [offering, setOffering] = useState(ownResidentProfile?.energeticOffering || "");
  const [seeking, setSeeking] = useState(ownResidentProfile?.seekingSupport || "");
  const [endeavors, setEndeavors] = useState(ownResidentProfile?.endeavors || "");
  const [discoverable, setDiscoverable] = useState(ownResidentProfile?.discoverable ?? true);
  const [shareLocation, setShareLocation] = useState(ownResidentProfile?.shareLocation ?? true);
  const [openExchange, setOpenExchange] = useState(ownResidentProfile?.openForExchange ?? true);
  const [avatarB64, setAvatarB64] = useState<string | null>(
    ownResidentProfile?.avatarBase64 ?? null
  );
  const [twinEnabled, setTwinEnabled] = useState(ownResidentProfile?.digitalTwinEnabled ?? false);
  const [twinName, setTwinName] = useState(
    ownResidentProfile?.digitalTwinName || "Mirror Companion"
  );
  const [savingIdentity, setSavingIdentity] = useState(false);

  // Pod creation & active pod workspace
  const [showCreatePod, setShowCreatePod] = useState(false);
  const [podName, setPodName] = useState("");
  const [podPurpose, setPodPurpose] = useState("");
  const [podDomain, setPodDomain] = useState("Research Pod");
  const [selectedPod, setSelectedPod] = useState<PodRecord | null>(null);
  const [podMembers, setPodMembers] = useState<PodMemberRecord[]>([]);
  const [podMessages, setPodMessages] = useState<PodMessageRecord[]>([]);
  const [podResources, setPodResources] = useState<PodResourceRecord[]>([]);
  const [podChatDraft, setPodChatDraft] = useState("");

  useEffect(() => {
    if (!socialAndPodsRepo || !selectedPod) {
      setPodMembers([]);
      setPodMessages([]);
      setPodResources([]);
      return;
    }
    const u1 = socialAndPodsRepo.subscribePodMembers(selectedPod.id, setPodMembers);
    const u2 = socialAndPodsRepo.subscribePodMessages(selectedPod.id, setPodMessages);
    const u3 = socialAndPodsRepo.subscribePodResources(selectedPod.id, setPodResources);
    return () => {
      u1();
      u2();
      u3();
    };
  }, [socialAndPodsRepo, selectedPod]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const b64 = await compressImageFileToBase64(f, 360, 140_000);
      setAvatarB64(b64);
    } catch {
      showMessage("Unable to process avatar image.");
    }
  };

  const handleSaveIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingIdentity(true);
    try {
      await saveFullResidentIdentity({
        displayName,
        locationCity: city,
        interestsCsv,
        skillsCsv,
        goalsAndDreams: goals,
        energeticOffering: offering,
        seekingSupport: seeking,
        endeavors,
        discoverable,
        shareLocation,
        openForExchange: openExchange,
        avatarBase64: avatarB64,
        digitalTwinEnabled: twinEnabled,
        digitalTwinName: twinName,
      });
    } finally {
      setSavingIdentity(false);
    }
  };

  const handleCreatePod = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!socialAndPodsRepo || !ownResidentProfile || !podName.trim()) {
      showMessage("Sign in & save your Resident Card first to create a Cloud Pod.");
      return;
    }
    await socialAndPodsRepo.createPod({
      ownerProfile: ownResidentProfile,
      name: podName.trim(),
      purpose: podPurpose.trim() || "Penta synergy & empirical inquiry",
      focusDomain: podDomain,
      visibility: "public",
      neededSkills: skillsCsv.split(",").map((s) => s.trim()).filter(Boolean),
      openPositions: ["Voice / Strategy", "Operational Stabilizer"],
    });
    setPodName("");
    setPodPurpose("");
    setShowCreatePod(false);
    showMessage("Collaborative Pod created");
  };

  const combinedPods = Array.from(
    new Map([...myPods, ...publicPods].map((p) => [p.id, p])).values()
  );

  const selectedPodPentaGates = new Set(
    podMembers.flatMap((m) => m.activatedGates).filter((g) => ALL_PENTA_GATES.includes(g))
  );

  return (
    <div className="space-y-5">
      {/* Resident Identity Card Editor */}
      <form
        onSubmit={handleSaveIdentity}
        className="rounded-2xl border border-[var(--outline)] bg-[var(--card)] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 overflow-hidden rounded-2xl border border-[var(--outline)] bg-[var(--surface)] flex items-center justify-center">
              {decodeMediaSrc(avatarB64) ? (
                <img src={decodeMediaSrc(avatarB64)!} alt="Avatar" className="h-full w-full object-cover" />
              ) : (
                <UserCheck className="h-5 w-5 text-[var(--primary)]" />
              )}
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-[var(--ink)]">
                Resident Identity Card
              </h3>
              <p className="text-xs text-[var(--muted)]">
                {activeFrameChart
                  ? `${activeFrameChart.hdType.name} · ${activeFrameChart.authority.name} · Profile ${activeFrameChart.profile.code}`
                  : "Chart Resident Profile"}
              </p>
            </div>
          </div>

          <label className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer">
            <ImagePlus className="h-3.5 w-3.5 text-[var(--primary)]" />
            Upload Avatar
            <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Display Name"
            className="rounded-xl border border-[var(--divider)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)] outline-none"
          />
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City"
            className="rounded-xl border border-[var(--divider)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)] outline-none"
          />
          <input
            type="text"
            value={interestsCsv}
            onChange={(e) => setInterestsCsv(e.target.value)}
            placeholder="Interests (comma separated)"
            className="rounded-xl border border-[var(--divider)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)] outline-none"
          />
          <input
            type="text"
            value={skillsCsv}
            onChange={(e) => setSkillsCsv(e.target.value)}
            placeholder="Skills (comma separated)"
            className="rounded-xl border border-[var(--divider)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)] outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <input
            type="text"
            value={offering}
            onChange={(e) => setOffering(e.target.value)}
            placeholder="What you naturally offer to a group or Pod..."
            className="rounded-xl border border-[var(--divider)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)] outline-none"
          />
          <input
            type="text"
            value={seeking}
            onChange={(e) => setSeeking(e.target.value)}
            placeholder="Collaborations, feedback, or bridges you are seeking..."
            className="rounded-xl border border-[var(--divider)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)] outline-none"
          />
          <input
            type="text"
            value={goals}
            onChange={(e) => setGoals(e.target.value)}
            placeholder="Current goals & creative arc"
            className="rounded-xl border border-[var(--divider)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)] outline-none"
          />
          <input
            type="text"
            value={endeavors}
            onChange={(e) => setEndeavors(e.target.value)}
            placeholder="Flagship endeavors"
            className="rounded-xl border border-[var(--divider)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)] outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
          <div className="flex flex-wrap gap-3 sm:gap-4 text-[var(--muted)]">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={discoverable}
                onChange={(e) => setDiscoverable(e.target.checked)}
                className="accent-[var(--primary)]"
              />
              Discoverable in Directory
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={shareLocation}
                onChange={(e) => setShareLocation(e.target.checked)}
                className="accent-[var(--primary)]"
              />
              Share City
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={openExchange}
                onChange={(e) => setOpenExchange(e.target.checked)}
                className="accent-[var(--primary)]"
              />
              Open for Exchange
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={twinEnabled}
                onChange={(e) => setTwinEnabled(e.target.checked)}
                className="accent-[var(--secondary)]"
              />
              Enable Mirror Twin ({twinName})
            </label>
          </div>

          <button
            type="submit"
            disabled={savingIdentity}
            className="w-full sm:w-auto rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--on-primary)] cursor-pointer shrink-0"
          >
            {savingIdentity ? "Saving..." : isSignedInUser ? "Sync Cloud Resident Card" : "Save Local Card"}
          </button>
        </div>
      </form>

      {/* Collaborative Pods & Penta Gap Matrix */}
      <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--secondary)]">
              <Users className="h-4 w-4" />
              Collaborative Pods & Penta Gate Analysis
            </span>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Form 3–5 person Penta pods to pool design skills and inspect missing BG5 structural gates.
            </p>
          </div>
          {isSignedInUser && (
            <button
              type="button"
              onClick={() => setShowCreatePod((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--secondary)] px-3.5 py-2 text-xs font-semibold text-[var(--on-secondary)] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Pod
            </button>
          )}
        </div>

        {showCreatePod && (
          <form onSubmit={handleCreatePod} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3.5 text-xs">
            <input
              type="text"
              required
              value={podName}
              onChange={(e) => setPodName(e.target.value)}
              placeholder="Pod Name (e.g., Harmonic Systems Lab)"
              className="rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-3 py-1.5 text-[var(--ink)]"
            />
            <input
              type="text"
              value={podDomain}
              onChange={(e) => setPodDomain(e.target.value)}
              placeholder="Domain (e.g., Research, Design)"
              className="rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-3 py-1.5 text-[var(--ink)]"
            />
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={podPurpose}
                onChange={(e) => setPodPurpose(e.target.value)}
                placeholder="Shared purpose"
                className="w-full sm:flex-1 min-w-0 rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-3 py-1.5 text-[var(--ink)]"
              />
              <button
                type="submit"
                className="rounded-lg bg-[var(--primary)] px-3 py-2 sm:py-1.5 font-semibold text-[var(--on-primary)] cursor-pointer shrink-0"
              >
                Launch
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 space-y-2 min-w-0">
            {combinedPods.length === 0 ? (
              <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-4 text-xs text-[var(--muted)]">
                {isSignedInUser
                  ? "No Pods active yet — launch the first collaborative Pod above."
                  : "Sign in with Google to browse and join live Firestore collaborative Pods."}
              </div>
            ) : (
              combinedPods.map((pod) => {
                const isMember = pod.memberUids.includes(currentUserId);
                return (
                  <div
                    key={pod.id}
                    onClick={() => setSelectedPod(pod)}
                    className={`rounded-xl border p-3.5 text-xs cursor-pointer transition min-w-0 ${
                      selectedPod?.id === pod.id
                        ? "border-[var(--primary)] bg-[var(--primary-container)]/30"
                        : "border-[var(--divider)] bg-[var(--surface-low)] hover:border-[var(--outline)]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--ink)] break-words">{pod.name}</span>
                      <span className="font-mono text-[10px] text-[var(--primary)] shrink-0">
                        {pod.memberUids.length} member(s)
                      </span>
                    </div>
                    <p className="mt-1 text-[var(--muted)] line-clamp-2 break-words">{pod.purpose}</p>
                    {!isMember && ownResidentProfile && socialAndPodsRepo && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void socialAndPodsRepo.joinPublicPod(pod, ownResidentProfile);
                          showMessage(`Joined ${pod.name}`);
                        }}
                        className="mt-2 rounded-lg bg-[var(--primary)] px-2.5 py-1 text-[11px] font-semibold text-[var(--on-primary)] cursor-pointer"
                      >
                        Join Pod
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="lg:col-span-7 rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-4 space-y-3 min-w-0">
            {!selectedPod ? (
              <div className="flex h-48 flex-col items-center justify-center text-center text-xs text-[var(--muted)]">
                <Sparkles className="h-5 w-5 text-[var(--primary)] mb-2" />
                Select a Pod to view Penta gate coverage, members, resources, and Pod chat.
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="font-display text-base font-semibold text-[var(--ink)] break-words">
                      {selectedPod.name}
                    </h4>
                    <div className="text-[11px] text-[var(--muted)]">
                      {podMembers.length} member(s) · {selectedPodPentaGates.size}/12 Penta Gates Active
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] font-mono text-[var(--primary)] shrink-0">
                    <Shield className="h-3.5 w-3.5" />
                    {selectedPod.focusDomain}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1">
                  {ALL_PENTA_GATES.map((g) => (
                    <span
                      key={g}
                      className={`rounded px-2 py-0.5 font-mono text-[10px] ${
                        selectedPodPentaGates.has(g)
                          ? "bg-[var(--primary-container)] text-[var(--on-primary-container)] font-semibold"
                          : "bg-[var(--surface)] text-[var(--muted)]"
                      }`}
                    >
                      G{g}
                    </span>
                  ))}
                </div>

                {podResources.length > 0 && (
                  <div className="space-y-1 text-xs">
                    <div className="font-semibold text-[var(--secondary)]">Shared Resources</div>
                    {podResources.map((r) => (
                      <div key={r.id} className="rounded bg-[var(--surface)] px-2.5 py-1.5 break-words">
                        <strong>{r.title}</strong> — <span className="text-[var(--muted)]">{r.summary}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1 text-xs">
                  {podMessages.map((m) => (
                    <div key={m.id} className="rounded-lg bg-[var(--surface)] px-3 py-1.5 break-words">
                      <strong className="text-[var(--primary)]">{m.senderName}: </strong>
                      <span className="text-[var(--ink)]">{m.text}</span>
                    </div>
                  ))}
                </div>

                {socialAndPodsRepo && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!podChatDraft.trim()) return;
                      await socialAndPodsRepo.sendPodMessage({
                        podId: selectedPod.id,
                        senderId: currentUserId,
                        senderName: displayName,
                        text: podChatDraft,
                      });
                      setPodChatDraft("");
                    }}
                    className="flex gap-2 pt-1"
                  >
                    <input
                      type="text"
                      value={podChatDraft}
                      onChange={(e) => setPodChatDraft(e.target.value)}
                      placeholder="Message Pod room..."
                      className="flex-1 min-w-0 rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--ink)] outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-[var(--primary)] px-3 py-1.5 text-xs font-semibold text-[var(--on-primary)] cursor-pointer shrink-0"
                    >
                      Send
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Discoverable Cloud Directory preview */}
      {discoverableResidents.length > 0 && (
        <div className="rounded-2xl border border-[var(--divider)] bg-[var(--card)] p-5 space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            Discoverable Community Residents ({discoverableResidents.length})
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {discoverableResidents.slice(0, 9).map((r) => (
              <div
                key={r.userId}
                className="rounded-xl border border-[var(--divider)] bg-[var(--surface-low)] p-3 text-xs"
              >
                <div className="font-semibold text-[var(--ink)]">{r.displayName}</div>
                <div className="font-mono text-[10px] text-[var(--primary)]">
                  {r.hdType} · {r.profileCode} {r.shareLocation && r.locationCity ? `· ${r.locationCity}` : ""}
                </div>
                {r.energeticOffering && (
                  <p className="mt-1 text-[11px] text-[var(--muted)] line-clamp-2">
                    {r.energeticOffering}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
