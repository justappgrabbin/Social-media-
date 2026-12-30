export type AsteroidGroup = "MAIN_BELT" | "CENTAUR" | "TNO_DWARF" | "LUNAR_POINT";

export interface AsteroidCatalogEntry {
  id: string;
  name: string;
  symbol: string;
  mpcNumber: number | null;
  swissBodyKind: "builtin" | "numbered" | "lilith_mean" | "lilith_true";
  swissBodyKey: number; // Body.* or MPC number
  group: AsteroidGroup;
  groupLabel: string;
  archetype: string;
  overviewExplanation: string;
  natalGuidance: string;
  retrogradeNote: string;
  hdLensNote: string;
}

export type FixedStarGroup = "ROYAL" | "FIRST_MAG" | "BEHENIAN" | "GALACTIC";

export interface FixedStarCatalogEntry {
  id: string;
  name: string;
  swissLookupName: string;
  designation: string;
  constellation: string;
  magnitude: number | null;
  spectralType: string;
  j2000TropicalLonDeg: number; // Fallback anchor if WASM file absent
  group: FixedStarGroup;
  groupLabel: string;
  planetaryNature: string;
  overviewExplanation: string;
  giftExpression: string;
  shadowWarning: string;
  hdLensNote: string;
}

export const ASTEROID_CATALOG: readonly AsteroidCatalogEntry[] = [
  {
    id: "CHIRON",
    name: "Chiron",
    symbol: "⚷",
    mpcNumber: 2060,
    swissBodyKind: "builtin",
    swissBodyKey: 15, // Body.Chiron
    group: "CENTAUR",
    groupLabel: "Centaur (Saturn–Uranus Bridge)",
    archetype: "Wounded Healer & Catalytic Bridge",
    overviewExplanation:
      "Orbiting between structured Saturn and awakening Uranus, Chiron marks the sensitive place where an unhealed vulnerability matures into lived mentorship, somatic medicine, and non-dogmatic wisdom.",
    natalGuidance:
      "Notice where pushing through pain fails while compassionate witness turns tenderness into your sharpest diagnostic gift for others.",
    retrogradeNote:
      "Chiron Retrograde turns the healing journey inward first: you decipher your own core wound privately before offering medicine publicly.",
    hdLensNote:
      "In Human Design, Chiron's ~50.5-year return marks the Post-Uranus flowering phase; its natal Gate shows what specific thematic wound matures into your later-life authority.",
  },
  {
    id: "CERES",
    name: "Ceres",
    symbol: "⚳",
    mpcNumber: 1,
    swissBodyKind: "builtin",
    swissBodyKey: 17, // Body.Ceres
    group: "MAIN_BELT",
    groupLabel: "Dwarf Planet / Main Belt",
    archetype: "Nurturance, Harvest & Seasonal Grief",
    overviewExplanation:
      "The largest body in the asteroid belt, Ceres governs how we feed, sustain, cultivate, and release attachment. She teaches healthy care versus smothering, and how grief transforms into fertile renewal.",
    natalGuidance:
      "Look at Ceres' sign, house, and Gate to see what forms of care, food, ritual, and rhythmic rest genuinely replenish your body.",
    retrogradeNote:
      "Ceres Retrograde signals self-parenting mastery: learning to nourish your own nervous system rather than over-caretaking everyone else.",
    hdLensNote:
      "Ceres' Gate shows what kind of tangible sustenance and stewardship you naturally grow and protect within your aura.",
  },
  {
    id: "PALLAS",
    name: "Pallas Athene",
    symbol: "⚴",
    mpcNumber: 2,
    swissBodyKind: "builtin",
    swissBodyKey: 18, // Body.Pallas
    group: "MAIN_BELT",
    groupLabel: "Main Belt Asteroid",
    archetype: "Pattern Intelligence & Strategic Craft",
    overviewExplanation:
      "Pallas Athene represents holistic pattern recognition, artistic geometry, diplomacy, and calm tactical defense. Rather than brute force, Pallas solves complexity through insight and elegant design.",
    natalGuidance:
      "Where Pallas sits, you instinctively spot systemic patterns, craft clean strategies, and resolve friction through clear intelligence.",
    retrogradeNote:
      "Pallas Retrograde favors intuitive, non-linear synthesis and questioning conventional frameworks before sharing your strategy.",
    hdLensNote:
      "Pallas sharpens the mental or instinctive Gate she touches into a precision pattern-detector.",
  },
  {
    id: "JUNO",
    name: "Juno",
    symbol: "⚵",
    mpcNumber: 3,
    swissBodyKind: "builtin",
    swissBodyKey: 19, // Body.Juno
    group: "MAIN_BELT",
    groupLabel: "Main Belt Asteroid",
    archetype: "Sacred Union, Agreements & Reciprocity",
    overviewExplanation:
      "Juno reveals what you require for genuine equal partnership, contractual fairness, and shared loyalty. She highlights where jealousy or power imbalances erupt when covenants are unclear.",
    natalGuidance:
      "Use Juno's Gate and house to define non-negotiable standards of mutual respect in long-term bonds and creative alliances.",
    retrogradeNote:
      "Juno Retrograde calls for re-evaluating social scripts around marriage or alliances so commitments honor your authentic rhythm.",
    hdLensNote:
      "Juno in a Human Design Gate shows the behavioral frequency through which trustworthy long-term partnerships lock in.",
  },
  {
    id: "VESTA",
    name: "Vesta",
    symbol: "⚶",
    mpcNumber: 4,
    swissBodyKind: "builtin",
    swissBodyKey: 20, // Body.Vesta
    group: "MAIN_BELT",
    groupLabel: "Main Belt Asteroid",
    archetype: "Sacred Hearth, Devotion & Undivided Focus",
    overviewExplanation:
      "Keeper of the inviolable flame, Vesta governs single-pointed devotion, sanctuary boundaries, chastity of attention, and rituals that protect your vital energy from scattering.",
    natalGuidance:
      "Vesta's placement marks where solitude and sacred dedication restore your clarity and amplify your craft.",
    retrogradeNote:
      "Vesta Retrograde refines inner temple boundaries: withdrawing scattered attention from external noise back to your core calling.",
    hdLensNote:
      "Vesta's Gate acts like a solar lamp inside your BodyGraph—where focused commitment magnetizes mastery.",
  },
  {
    id: "PHOLUS",
    name: "Pholus",
    symbol: "⌖",
    mpcNumber: 5145,
    swissBodyKind: "builtin",
    swissBodyKey: 16, // Body.Pholus
    group: "CENTAUR",
    groupLabel: "Centaur (Saturn–Neptune Bridge)",
    archetype: "Small Trigger, Uncorked Transformation",
    overviewExplanation:
      "Named for the centaur who opened an ancient cask and unleashed unstoppable change, Pholus marks tiny tipping-point catalysts that crack open generational patterns.",
    natalGuidance:
      "Respect subtle turning points in this Gate or house: small aligned choices ripple far wider than expected.",
    retrogradeNote:
      "Pholus Retrograde reveals slow-building internal pressure that seeks conscious release rather than abrupt upheaval.",
    hdLensNote:
      "Pholus highlights a dormant trigger Gate where seemingly minor invitations cascade into major trajectory shifts.",
  },
  {
    id: "HYGIEA",
    name: "Hygiea",
    symbol: "⚕",
    mpcNumber: 10,
    swissBodyKind: "numbered",
    swissBodyKey: 10,
    group: "MAIN_BELT",
    groupLabel: "Main Belt (4th Largest Asteroid)",
    archetype: "Preventive Health, Somatic Order & Cleanliness",
    overviewExplanation:
      "Hygiea represents holistic preventive wellbeing—sleep hygiene, nervous system pacing, detoxification, and designing daily rhythms that prevent burnout before symptoms speak.",
    natalGuidance:
      "Honor this Gate as a somatic barometer; subtle physical discomfort here asks for cleaner environment or pacing.",
    retrogradeNote:
      "Hygiea Retrograde points to private body rituals and root-cause healing rather than surface remedies.",
    hdLensNote:
      "Paired with PHS Variables, Hygiea's Gate shows how bodily coherence is maintained in everyday practice.",
  },
  {
    id: "PSYCHE",
    name: "Psyche",
    symbol: "Ψ",
    mpcNumber: 16,
    swissBodyKind: "numbered",
    swissBodyKey: 16,
    group: "MAIN_BELT",
    groupLabel: "Metallic M-Type Asteroid",
    archetype: "Soul Perception, Sensitivity & Psychological Depth",
    overviewExplanation:
      "A dense iron-nickel core thought to be an exposed planetary heart, Psyche tracks emotional translucence, telepathic empathy, artistic sensitivity, and trials that temper the soul.",
    natalGuidance:
      "Protect quiet decompression around Psyche's Gate so deep empathy does not dissolve your energetic clarity.",
    retrogradeNote:
      "Psyche Retrograde deepens inner dream life and intuitive recall of unspoken emotional undercurrents.",
    hdLensNote:
      "Psyche infuses its Human Design Gate with delicate psychic receptivity and poetic resonance.",
  },
  {
    id: "EROS",
    name: "Eros",
    symbol: "♥",
    mpcNumber: 433,
    swissBodyKind: "numbered",
    swissBodyKey: 433,
    group: "MAIN_BELT",
    groupLabel: "Near-Earth Amor Asteroid",
    archetype: "Erotic Spark, Vital Desire & Creative Passion",
    overviewExplanation:
      "Eros is the primal longing for union, aliveness, and intoxicating creative attraction—what makes you feel viscerally awake and magnetized toward another soul or passion.",
    natalGuidance:
      "Notice what kind of conversation, aura, or creative pursuit ignites immediate magnetic vitality in this Gate.",
    retrogradeNote:
      "Eros Retrograde channels passion inward into art, self-cultivation, and selective desire before outer pursuit.",
    hdLensNote:
      "Eros electrifies the Gate it inhabits with unmistakable attraction and creative urgency.",
  },
  {
    id: "ASTRAEA",
    name: "Astraea",
    symbol: "⚖",
    mpcNumber: 5,
    swissBodyKind: "numbered",
    swissBodyKey: 5,
    group: "MAIN_BELT",
    groupLabel: "Main Belt Asteroid",
    archetype: "Discerning Witness & Natural Justice",
    overviewExplanation:
      "The starry maiden who lingered longest on Earth before ascending, Astraea governs clear ethical weighing, quiet persistence, and knowing the exact moment a cycle is complete.",
    natalGuidance:
      "Where Astraea sits, you hold long patience—yet once fairness crosses a clear threshold, detachment is clean and final.",
    retrogradeNote:
      "Astraea Retrograde sharpens inner ethical discernment when external standards feel compromised.",
    hdLensNote:
      "Astraea anchors its Gate with calm discrimination between genuine alignment and performative drama.",
  },
  {
    id: "LILITH_1181",
    name: "Lilith (1181)",
    symbol: "⚸",
    mpcNumber: 1181,
    swissBodyKind: "numbered",
    swissBodyKey: 1181,
    group: "MAIN_BELT",
    groupLabel: "Main Belt Asteroid (MPC 1181)",
    archetype: "Physical Autonomy & Untamed Sovereignty",
    overviewExplanation:
      "Distinct from lunar Black Moon Lilith points, asteroid 1181 Lilith measures embodied boundary refusal: the raw instinct to stay unbought, unshrunk, and true to your own skin.",
    natalGuidance:
      "Stand firm when pressure urges you to dilute the gift of this Gate simply to stay palatable.",
    retrogradeNote:
      "Asteroid Lilith Retrograde cools outward rebellion into quiet, immovable self-sovereignty.",
    hdLensNote:
      "1181 Lilith marks an uncompromising boundary Gate in the chart where authenticity rejects conformity.",
  },
  {
    id: "BML_MEAN",
    name: "Black Moon Lilith",
    symbol: "☾",
    mpcNumber: null,
    swissBodyKind: "lilith_mean",
    swissBodyKey: 12, // Body.MeanApog
    group: "LUNAR_POINT",
    groupLabel: "Mean Lunar Apogee",
    archetype: "Primal Shadow, Taboo Truth & Magnetic Void",
    overviewExplanation:
      "Not a physical rock but the Moon's farthest orbital point from Earth, Mean Black Moon Lilith marks an instinctive hunger for freedom, unvarnished truth, and liberation from shame.",
    natalGuidance:
      "Observe where exile or judgment historically triggered defensiveness; integrating this point turns shadow into calm charisma.",
    retrogradeNote:
      "The lunar apogee moves mostly direct in zodiacal mean precession, indexing long-wave shadow integration.",
    hdLensNote:
      "Black Moon Lilith in a Gate reveals raw shadow potency that transforms into magnetic sovereignty once consciously owned.",
  },
  {
    id: "NESSUS",
    name: "Nessus",
    symbol: "⚡",
    mpcNumber: 7066,
    swissBodyKind: "numbered",
    swissBodyKey: 7066,
    group: "CENTAUR",
    groupLabel: "Centaur (Saturn–Pluto Crosser)",
    archetype: "Ancestral Reckoning & Breaking Cycles",
    overviewExplanation:
      "Nessus confronts inherited abuse, manipulative entanglement, or toxic debt—demanding radical honesty so harmful lineage loops end cleanly with you.",
    natalGuidance:
      "Refuse subtle guilt hooks in this house or Gate; clean boundaries transmute heavy legacy into generational liberation.",
    retrogradeNote:
      "Nessus Retrograde inspects internalized ancestral scripts before external confrontation.",
    hdLensNote:
      "Nessus marks the Gate where lineage conditioning ends and lucid self-responsibility begins.",
  },
  {
    id: "CHARIKLO",
    name: "Chariklo",
    symbol: "◎",
    mpcNumber: 10199,
    swissBodyKind: "numbered",
    swissBodyKey: 10199,
    group: "CENTAUR",
    groupLabel: "Ringed Centaur (Saturn–Uranus)",
    archetype: "Compassionate Witness & Ringed Sanctuary",
    overviewExplanation:
      "Consort of Chiron and the first known ringed minor planet, Chariklo represents non-anxious presence: holding clear, protective space for others through major transitions without absorbing their storm.",
    natalGuidance:
      "Your quiet stability around Chariklo's Gate helps others breathe and hear their own Inner Authority.",
    retrogradeNote:
      "Chariklo Retrograde deepens personal inner sanctuary before stepping into caretaker roles.",
    hdLensNote:
      "Chariklo wraps its Human Design Gate in calm, ringed containment—healing through presence rather than fixing.",
  },
  {
    id: "ERIS",
    name: "Eris",
    symbol: "⯰",
    mpcNumber: 136199,
    swissBodyKind: "numbered",
    swissBodyKey: 136199,
    group: "TNO_DWARF",
    groupLabel: "Dwarf Planet (Scattered Disc)",
    archetype: "Disruptive Truth & Uninvited Honesty",
    overviewExplanation:
      "More massive than Pluto, Eris exposes comfortable illusions, exclusionary cliques, and polite stagnation. She invites fierce authenticity when false harmony costs your soul.",
    natalGuidance:
      "Channel Eris' Gate into principled reform and fearless candor rather than reactive antagonism.",
    retrogradeNote:
      "Because Eris moves slowly (~558-year orbit), her annual retrograde periods anchor shared generational awakenings.",
    hdLensNote:
      "Eris charges its Gate with evolutionary friction—catalyzing necessary mutation where systems grow stale.",
  },
  {
    id: "SEDNA",
    name: "Sedna",
    symbol: "◈",
    mpcNumber: 90377,
    swissBodyKind: "numbered",
    swissBodyKey: 90377,
    group: "TNO_DWARF",
    groupLabel: "Detached Inner Oort Object",
    archetype: "Deep-Time Resilience & Oceanic Awakening",
    overviewExplanation:
      "On an ~11,400-year elliptical orbit far past the Kuiper cliff, Sedna embodies transpersonal endurance, spiritual renewal after betrayal, and deep ecological memory.",
    natalGuidance:
      "Sedna's Gate operates on a slow mythic timescale—trust patient spiritual depth over quick worldly validation.",
    retrogradeNote:
      "Sedna Retrograde tunes awareness to quiet subterranean intuition and long-horizon purpose.",
    hdLensNote:
      "Sedna places a generational crystal inside its Gate, tuning your chart to collective ocean-deep shifts.",
  },
  {
    id: "QUAOAR",
    name: "Quaoar",
    symbol: "❋",
    mpcNumber: 50000,
    swissBodyKind: "numbered",
    swissBodyKey: 50000,
    group: "TNO_DWARF",
    groupLabel: "Kuiper Belt Dwarf Candidate",
    archetype: "Creation Song & Emergent Reality",
    overviewExplanation:
      "Named for the Tongva creator deity who danced reality into coherence, Quaoar governs singing new structures into existence through rhythmic creative mastery.",
    natalGuidance:
      "Treat this Gate as a studio for patient world-building—daily small rhythms weave lasting form.",
    retrogradeNote:
      "Quaoar Retrograde incubates new cultural visions privately before public debut.",
    hdLensNote:
      "Quaoar links this Gate to formative creativity that harmonizes tribe and cosmos.",
  },
  {
    id: "VARUNA",
    name: "Varuna",
    symbol: "≋",
    mpcNumber: 20000,
    swissBodyKind: "numbered",
    swissBodyKey: 20000,
    group: "TNO_DWARF",
    groupLabel: "Classical Kuiper Belt Object",
    archetype: "Cosmic Order, Reputation & Sovereign Reach",
    overviewExplanation:
      "Vedic lord of cosmic waters and moral law (Rta), Varuna magnifies long-range visibility, integrity under scrutiny, and standing firmly behind your word.",
    natalGuidance:
      "Notice how actions in Varuna's Gate echo publicly; align speech and promise with durable truth.",
    retrogradeNote:
      "Varuna Retrograde turns scrutiny inward, refining conscience and craft standards.",
    hdLensNote:
      "Varuna gives its Gate broad panoramic perspective and accountability to timeless law.",
  },
  {
    id: "ORCUS",
    name: "Orcus",
    symbol: "❖",
    mpcNumber: 90482,
    swissBodyKind: "numbered",
    swissBodyKey: 90482,
    group: "TNO_DWARF",
    groupLabel: "Kuiper Belt Plutino",
    archetype: "Sacred Oaths & Underworld Accountability",
    overviewExplanation:
      "Anti-Pluto by orbit symmetry, Orcus tests whether vows spoken in light hold true in dark hours—rewarding fidelity to soul purpose over opportunistic shortcuts.",
    natalGuidance:
      "Make fewer promises through this Gate, and treat every commitment you do make as sacred.",
    retrogradeNote:
      "Orcus Retrograde audits unspoken obligations and helps renegotiate outdated vows cleanly.",
    hdLensNote:
      "Orcus stabilizes its Gate with unshakeable inner seriousness and oath-bound depth.",
  },
  {
    id: "HAUMEA",
    name: "Haumea",
    symbol: "✿",
    mpcNumber: 136108,
    swissBodyKind: "numbered",
    swissBodyKey: 136108,
    group: "TNO_DWARF",
    groupLabel: "Dwarf Planet (Ringed Ellipsoid)",
    archetype: "Regenerative Fertility & Primal Abundance",
    overviewExplanation:
      "Hawaiian goddess of childbirth and volcanic renewal, Haumea spins rapidly into a lustrous ellipsoid—symbolizing creative proliferation and ecological abundance.",
    natalGuidance:
      "Where Haumea lands, effortless fruitfulness emerges when you collaborate with organic cycles instead of forcing.",
    retrogradeNote:
      "Haumea Retrograde restores depleted creative reserves in quiet seclusion.",
    hdLensNote:
      "Haumea infuses its Gate with natural regenerative vitality and multi-form fertility.",
  },
  {
    id: "MAKEMAKE",
    name: "Makemake",
    symbol: "✺",
    mpcNumber: 136472,
    swissBodyKind: "numbered",
    swissBodyKey: 136472,
    group: "TNO_DWARF",
    groupLabel: "Kuiper Belt Dwarf Planet",
    archetype: "Planetary Stewardship & Earth Resourcefulness",
    overviewExplanation:
      "Named for Rapa Nui's creator deity of fertility and seabirds, Makemake asks how innovation serves living ecosystems rather than depleting them.",
    natalGuidance:
      "Bring ecological realism and joyful inventiveness to themes governed by this Gate.",
    retrogradeNote:
      "Makemake Retrograde refines sustainable resource habits quietly.",
    hdLensNote:
      "Makemake anchors its Gate in stewardship of shared material resources and collective renewal.",
  },
  {
    id: "IXION",
    name: "Ixion",
    symbol: "✵",
    mpcNumber: 28978,
    swissBodyKind: "numbered",
    swissBodyKey: 28978,
    group: "TNO_DWARF",
    groupLabel: "Kuiper Belt Plutino",
    archetype: "Redemption Cycles & Hubris Guardrails",
    overviewExplanation:
      "Ixion teaches the thin line between bold second-chance renewal and repeating blind impulse—inviting gratitude, humility, and conscious course correction.",
    natalGuidance:
      "Watch impatience or entitlement in this Gate; grounded gratitude unlocks genuine breakthroughs.",
    retrogradeNote:
      "Ixion Retrograde highlights recurring patterns ready for conscious transcendence.",
    hdLensNote:
      "Ixion sharpens awareness of repeated lessons turning into hard-won maturity within its Gate.",
  },
];

export const FIXED_STAR_CATALOG: readonly FixedStarCatalogEntry[] = [
  {
    id: "REGULUS",
    name: "Regulus",
    swissLookupName: "Regulus",
    designation: "α Leonis",
    constellation: "Leo",
    magnitude: 1.4,
    spectralType: "B8 IVn (Quadruple Blue-White)",
    j2000TropicalLonDeg: 149.829,
    group: "ROYAL",
    groupLabel: "Royal Star of Persia (North · Watcher of Heaven)",
    planetaryNature: "Mars / Jupiter",
    overviewExplanation:
      "The Heart of the Lion (entered Virgo in late 2011), Regulus bestows commanding dignity, spotlight reach, and royal leadership—conditional upon releasing petty vengeance.",
    giftExpression: "Magnanimous courage, noble public stewardship, effortless command of rooms.",
    shadowWarning: "Falling through pride, vindictiveness, or refusing humble counsel when challenged.",
    hdLensNote:
      "Regulus activates its Gate with sovereign visibility—asking your Strategy & Authority to lead without ego distortion.",
  },
  {
    id: "ALDEBARAN",
    name: "Aldebaran",
    swissLookupName: "Aldebaran",
    designation: "α Tauri",
    constellation: "Taurus",
    magnitude: 0.86,
    spectralType: "K5 III (Orange Giant)",
    j2000TropicalLonDeg: 69.79,
    group: "ROYAL",
    groupLabel: "Royal Star of Persia (East · Eye of the Bull)",
    planetaryNature: "Mars",
    overviewExplanation:
      "Watcher of the East and Vedic Rohini ('Red One'), Aldebaran grants incisive intellect, eloquent pioneering drive, and steadfast honor when ethics remain spotless.",
    giftExpression: "Courageous clarity, unwavering integrity, charismatic leadership on major frontiers.",
    shadowWarning: "Testing integrity via shortcuts or restless confrontation under pressure.",
    hdLensNote:
      "Aldebaran amplifies the truth-seeking stamina of any planet or Gate anchored around ~9°–10° Gemini.",
  },
  {
    id: "ANTARES",
    name: "Antares",
    swissLookupName: "Antares",
    designation: "α Scorpii",
    constellation: "Scorpio",
    magnitude: 0.91,
    spectralType: "M1.5 Iab (Red Supergiant)",
    j2000TropicalLonDeg: 249.753,
    group: "ROYAL",
    groupLabel: "Royal Star of Persia (West · Heart of the Scorpion)",
    planetaryNature: "Mars / Jupiter",
    overviewExplanation:
      "Watcher of the West opposite Aldebaran, Antares brings intense strategic depth, crisis courage, and cathartic rebirth once obsession gives way to calm perspective.",
    giftExpression: "Fearless transformation, penetrating crisis insight, decisive protective power.",
    shadowWarning: "Compulsive extremes, manufactured crisis, or all-or-nothing fixation.",
    hdLensNote:
      "Antares charges its Sagittarius Gate (~9°–10° ♐) with penetrating existential focus and alchemical courage.",
  },
  {
    id: "FOMALHAUT",
    name: "Fomalhaut",
    swissLookupName: "Fomalhaut",
    designation: "α Piscis Austrini",
    constellation: "Piscis Austrinus",
    magnitude: 1.16,
    spectralType: "A3 V (White Main Sequence)",
    j2000TropicalLonDeg: 333.853,
    group: "ROYAL",
    groupLabel: "Royal Star of Persia (South · Mouth of the Fish)",
    planetaryNature: "Venus / Mercury",
    overviewExplanation:
      "Watcher of the South, Fomalhaut illuminates poetic vision, mystical charisma, and enduring idealism—thriving when dreams remain anchored to authentic conscience.",
    giftExpression: "Inspiring artistry, noble spiritual vision, luminous creative legacy.",
    shadowWarning: "Disillusionment when pursuing escapist fantasy or compromising core ideals.",
    hdLensNote:
      "Fomalhaut imbues its Pisces Gate (~3°–4° ♓) with numinous poetic charisma and oceanic idealism.",
  },
  {
    id: "SIRIUS",
    name: "Sirius",
    swissLookupName: "Sirius",
    designation: "α Canis Majoris",
    constellation: "Canis Major",
    magnitude: -1.46,
    spectralType: "A1 V + DA2 Binary",
    j2000TropicalLonDeg: 104.085,
    group: "FIRST_MAG",
    groupLabel: "Brightest Star in Night Sky (Behenian)",
    planetaryNature: "Jupiter / Mars",
    overviewExplanation:
      "Sacred star of Isis and Vedic Lubdhaka, Sirius magnifies ordinary efforts to extraordinary scale—turning faithful stewardship and devotion into lasting renown.",
    giftExpression: "Luminous amplification, faithful mentorship, turning small craft into sacred service.",
    shadowWarning: "Burning out through frantic pace or seeking fame for its own sake.",
    hdLensNote:
      "Sirius (~14° Cancer) elevates any natal planet or Gate here with radiant mythic amplification.",
  },
  {
    id: "ARCTURUS",
    name: "Arcturus",
    swissLookupName: "Arcturus",
    designation: "α Bootis",
    constellation: "Bootes",
    magnitude: -0.05,
    spectralType: "K1.5 III (Orange Giant)",
    j2000TropicalLonDeg: 204.228,
    group: "FIRST_MAG",
    groupLabel: "1st-Magnitude Pioneer (Svāti · Behenian)",
    planetaryNature: "Jupiter / Mars",
    overviewExplanation:
      "The Guardian of the Bear (~24° Libra right beside Spica), Arcturus marks progressive pathfinders who build fairer systems and step into unmapped social futures.",
    giftExpression: "Justice-minded leadership, bold civic reform, intuitive foresight.",
    shadowWarning: "Restless impatience when institutions lag behind your vision.",
    hdLensNote:
      "Sitting in Gate 57/32 neighborhood (~24° ♎), Arcturus hones instinctive intuition for what endures.",
  },
  {
    id: "SPICA",
    name: "Spica",
    swissLookupName: "Spica",
    designation: "α Virginis",
    constellation: "Virgo",
    magnitude: 0.97,
    spectralType: "B1 III-IV Binary",
    j2000TropicalLonDeg: 203.836,
    group: "BEHENIAN",
    groupLabel: "Royal-Tier Behenian Star (Chitrā)",
    planetaryNature: "Venus / Mars",
    overviewExplanation:
      "The Wheat Ear held in the Virgin's hand (~23°50' Libra), Spica is traditionally hailed as one of the sky's most fortunate stars—granting protective grace, brilliance, and artistry.",
    giftExpression: "Refined mastery, fortunate timing, scholarly brilliance, artistic protection.",
    shadowWarning: "Taking talent or fortunate alliances for granted.",
    hdLensNote:
      "Closely paired with Arcturus in Gate 32/50 Libra arc, Spica blesses its Gate with grace and fertile brilliance.",
  },
  {
    id: "VEGA",
    name: "Vega",
    swissLookupName: "Vega",
    designation: "α Lyrae",
    constellation: "Lyra",
    magnitude: 0.03,
    spectralType: "A0 Va (Rapid-Spinning White Star)",
    j2000TropicalLonDeg: 285.3,
    group: "FIRST_MAG",
    groupLabel: "1st-Magnitude Cultural Star (Abhijit · Behenian)",
    planetaryNature: "Venus / Mercury",
    overviewExplanation:
      "The Falling Vulture & Orpheus' Lyre (~15° Capricorn), Vega radiates calm magnetism, musical taste, philosophical poise, and quiet political charm.",
    giftExpression: "Sophisticated artistry, hypnotic voice or writing, dignified influence.",
    shadowWarning: "Aloof detachment or coolly curating impressions over warmth.",
    hdLensNote:
      "Vega anchors Capricorn's Gate 54/61 region with resonant artistic and contemplative magnetism.",
  },
  {
    id: "CANOPUS",
    name: "Canopus",
    swissLookupName: "Canopus",
    designation: "α Carinae",
    constellation: "Carina",
    magnitude: -0.74,
    spectralType: "A9 II (Bright Supergiant)",
    j2000TropicalLonDeg: 104.98,
    group: "FIRST_MAG",
    groupLabel: "2nd Brightest Star (Agastya · Pathfinder)",
    planetaryNature: "Saturn / Jupiter",
    overviewExplanation:
      "Ancient celestial rudder for Southern Hemisphere mariners, Canopus grants long-range educational vision, pious wisdom, and steady orientation across unfamiliar terrain.",
    giftExpression: "Steady guidance in uncertainty, global perspective, patient synthesis.",
    shadowWarning: "Excessive austerity or isolation when charting remote territory.",
    hdLensNote:
      "Right beside Sirius near ~15° Cancer, Canopus anchors Gate 62/53 with timeless navigational gravity.",
  },
  {
    id: "RIGIL_KENT",
    name: "Rigil Kentaurus",
    swissLookupName: "Rigil Kentaurus",
    designation: "α Centauri",
    constellation: "Centaurus",
    magnitude: -0.1,
    spectralType: "G2 V + K1 V + Proxima",
    j2000TropicalLonDeg: 239.48,
    group: "FIRST_MAG",
    groupLabel: "Nearest Star System (Toliman · Chiron Resonance)",
    planetaryNature: "Venus / Jupiter",
    overviewExplanation:
      "At just 4.37 light-years, Alpha Centauri (Toliman / Rigil Kentaurus) represents bridging high intellect with grounded earthly care, respected mentorship, and durable friendships.",
    giftExpression: "Bridge-building grace, high social esteem, synthesis of mind and heart.",
    shadowWarning: "Emotional stubbornness or resisting help until exhausted.",
    hdLensNote:
      "Located in Scorpio–Sagittarius cusp Gate 14 (~29° ♏), Rigil Kentaurus energizes empowered stewardship of resources.",
  },
  {
    id: "CAPELLA",
    name: "Capella",
    swissLookupName: "Capella",
    designation: "α Aurigae",
    constellation: "Auriga",
    magnitude: 0.08,
    spectralType: "G8 III + G1 III Binary",
    j2000TropicalLonDeg: 81.86,
    group: "FIRST_MAG",
    groupLabel: "1st-Magnitude Star (Brahma Hṛdaya · Behenian)",
    planetaryNature: "Mars / Mercury",
    overviewExplanation:
      "The Little Goat on the Charioteer's shoulder (~21°51' Gemini), Capella radiates irrepressible curiosity, love of freedom, swift wit, and humanitarian learning.",
    giftExpression: "Rapid cross-disciplinary insight, generous teaching, courageous autonomy.",
    shadowWarning: "Restless mental scattering or resisting helpful structure.",
    hdLensNote:
      "Capella quickens Gate 12/45 in late Gemini with nimble articulation and civic alertness.",
  },
  {
    id: "RIGEL",
    name: "Rigel",
    swissLookupName: "Rigel",
    designation: "β Orionis",
    constellation: "Orion",
    magnitude: 0.18,
    spectralType: "B8 Ia (Blue Supergiant)",
    j2000TropicalLonDeg: 76.832,
    group: "FIRST_MAG",
    groupLabel: "1st-Magnitude Royal Warrior (Orion's Foot)",
    planetaryNature: "Jupiter / Mars",
    overviewExplanation:
      "One of the most luminous stars in our galactic neighborhood (~16°50' Gemini), Rigel grants pragmatic ambition, mentorship skill, and the will to civilize raw ideas.",
    giftExpression: "Structured mastery, inspiring technical leadership, constructive action.",
    shadowWarning: "Overworking to prove strength or rigid perfectionism.",
    hdLensNote:
      "In Gate 35/16 Gemini, Rigel focuses experiential drive toward tangible mastery.",
  },
  {
    id: "BETELGEUSE",
    name: "Betelgeuse",
    swissLookupName: "Betelgeuse",
    designation: "α Orionis",
    constellation: "Orion",
    magnitude: 0.42,
    spectralType: "M1-2 Ia-ab (Red Supergiant)",
    j2000TropicalLonDeg: 88.757,
    group: "FIRST_MAG",
    groupLabel: "1st-Magnitude Star (Ārdrā · Giant's Shoulder)",
    planetaryNature: "Mars / Mercury",
    overviewExplanation:
      "Towering red supergiant on Orion's shoulder (~28°45' Gemini), Betelgeuse bestows unblocked life-force, rapid social rise, inventive daring, and charismatic executive presence.",
    giftExpression: "Audacious creativity, natural authority in crisis, contagious vitality.",
    shadowWarning: "Burnout from dramatic extremes or impulsive leaps without timing.",
    hdLensNote:
      "Near 29° Gemini in Gate 15/52 bridge, Betelgeuse magnifies aura breadth and extreme rhythm.",
  },
  {
    id: "PROCYON",
    name: "Procyon",
    swissLookupName: "Procyon",
    designation: "α Canis Minoris",
    constellation: "Canis Minor",
    magnitude: 0.37,
    spectralType: "F5 IV-V Binary",
    j2000TropicalLonDeg: 115.787,
    group: "FIRST_MAG",
    groupLabel: "1st-Magnitude Star (Behenian)",
    planetaryNature: "Mercury / Mars",
    overviewExplanation:
      "The star that rises just before the Dog Star Sirius (~25°47' Cancer), Procyon gives quick wit, enthusiastic bursts of progress, and agile opportunism.",
    giftExpression: "Nimble timing, infectious enthusiasm, swift rescue of stalled projects.",
    shadowWarning: "Rushing forward too fast and neglecting long-term follow-through.",
    hdLensNote:
      "Resonating inside Cancer Gate 56/31 region, Procyon rewards patient Strategy over hasty initiation.",
  },
  {
    id: "ACHERNAR",
    name: "Achernar",
    swissLookupName: "Achernar",
    designation: "α Eridani",
    constellation: "Eridanus",
    magnitude: 0.46,
    spectralType: "B6 Vep (Flattened Blue Star)",
    j2000TropicalLonDeg: 345.303,
    group: "FIRST_MAG",
    groupLabel: "1st-Magnitude Southern Star (River's Mouth)",
    planetaryNature: "Jupiter",
    overviewExplanation:
      "Marking the Delta of the Celestial River (~15°18' Pisces), Achernar brings swift crisis resolution, philosophical devotion, and spiritual clarity after turbulent passages.",
    giftExpression: "Graceful action under pressure, scholarly honor, healing transition.",
    shadowWarning: "Feeling overwhelmed by collective currents without clear boundaries.",
    hdLensNote:
      "Seated around Gate 22/36 in Pisces, Achernar refines emotional turbulence into spiritual poise.",
  },
  {
    id: "ALTAIR",
    name: "Altair",
    swissLookupName: "Altair",
    designation: "α Aquilae",
    constellation: "Aquila",
    magnitude: 0.76,
    spectralType: "A7 V (Rapid Rotator)",
    j2000TropicalLonDeg: 301.766,
    group: "FIRST_MAG",
    groupLabel: "1st-Magnitude Eagle Star (Śravaṇa)",
    planetaryNature: "Mars / Jupiter",
    overviewExplanation:
      "The Flying Eagle right beside the Gate 41 Rave Mandala start (~1°46' Aquarius), Altair bestows audacious leap-taking, eagle-eyed clarity, and fearless independence.",
    giftExpression: "Confident daring, rapid ascent when opportunity opens, visionary courage.",
    shadowWarning: "Fierce restlessness or risk-taking without emotional timing.",
    hdLensNote:
      "Standing right at the Mandala's Gate 60/41 pressure threshold, Altair sparks evolutionary beginnings.",
  },
  {
    id: "ACRUX",
    name: "Acrux",
    swissLookupName: "Acrux",
    designation: "α Crucis",
    constellation: "Crux (Southern Cross)",
    magnitude: 0.81,
    spectralType: "B0.5 IV Multiple",
    j2000TropicalLonDeg: 221.88,
    group: "FIRST_MAG",
    groupLabel: "1st-Magnitude Southern Cross Apex",
    planetaryNature: "Jupiter",
    overviewExplanation:
      "Anchor of the Southern Cross (~11°53' Scorpio), Acrux imparts ritual gravity, mystic depth, and quiet determination to bring unseen spiritual truths into tangible reality.",
    giftExpression: "Ceremonial discernment, steady endurance, profound symbolic insight.",
    shadowWarning: "Bearing heavy collective burdens out of duty rather than joy.",
    hdLensNote:
      "Inside Scorpio's Gate 1/43 zone, Acrux deepens creative mutation and individual self-expression.",
  },
  {
    id: "POLLUX",
    name: "Pollux",
    swissLookupName: "Pollux",
    designation: "β Geminorum",
    constellation: "Gemini",
    magnitude: 1.14,
    spectralType: "K0 III (Orange Giant)",
    j2000TropicalLonDeg: 113.217,
    group: "FIRST_MAG",
    groupLabel: "1st-Magnitude Twin (Punarvasu)",
    planetaryNature: "Mars",
    overviewExplanation:
      "The Immortal Twin (~23°13' Cancer), Pollux represents gritty resourcefulness, fearless honesty, and hard-won resilience forged by direct worldly experience.",
    giftExpression: "Battle-tested discernment, loyal protection, athletic or civic endurance.",
    shadowWarning: "Brusque defensiveness or picking unnecessary fights.",
    hdLensNote:
      "In Cancer Gate 62/56 corridor, Pollux pairs concrete detail with resilient storytelling.",
  },
  {
    id: "CASTOR",
    name: "Castor",
    swissLookupName: "Castor",
    designation: "α Geminorum",
    constellation: "Gemini",
    magnitude: 1.58,
    spectralType: "A1 V Sextuple System",
    j2000TropicalLonDeg: 110.242,
    group: "BEHENIAN",
    groupLabel: "Major Star (6-Star System · Twins)",
    planetaryNature: "Mercury",
    overviewExplanation:
      "Six stars orbiting as one brilliant point (~20°14' Cancer), Castor bestows incisive writing, agile scholarship, and creative versatility—though early trials sharpen maturity.",
    giftExpression: "Eloquent mind, literary and scientific versatility, poised wit.",
    shadowWarning: "Overthinking setbacks instead of pivoting cleanly.",
    hdLensNote:
      "Castor quickens Cancer Gate 53/62 with multi-layered curiosity and storytelling clarity.",
  },
  {
    id: "DENEB",
    name: "Deneb",
    swissLookupName: "Deneb",
    designation: "α Cygni",
    constellation: "Cygnus",
    magnitude: 1.25,
    spectralType: "A2 Ia (White Supergiant)",
    j2000TropicalLonDeg: 335.319,
    group: "FIRST_MAG",
    groupLabel: "1st-Magnitude Supergiant (Swan's Tail)",
    planetaryNature: "Venus / Mercury",
    overviewExplanation:
      "One of the intrinsically brightest stars known (~5°19' Pisces), Deneb inspires far-reaching intelligence, artistic flight, and capacity to synthesize big ideas effortlessly.",
    giftExpression: "Elevated idealism, graceful communication, soaring imaginative scope.",
    shadowWarning: "Floating above mundane details until practical foundations slip.",
    hdLensNote:
      "Sitting beside Fomalhaut in Pisces Gate 37/63 arc, Deneb blends logical pattern questioning with artistic grace.",
  },
  {
    id: "BELLATRIX",
    name: "Bellatrix",
    swissLookupName: "Bellatrix",
    designation: "γ Orionis",
    constellation: "Orion",
    magnitude: 1.64,
    spectralType: "B2 III (Blue Giant)",
    j2000TropicalLonDeg: 80.948,
    group: "FIRST_MAG",
    groupLabel: "Amazon Star (Orion's Left Shoulder)",
    planetaryNature: "Mars / Mercury",
    overviewExplanation:
      "The Female Warrior (~20°57' Gemini), Bellatrix gives quick civic courage, sharp articulation, and strength gained through facing personal shadow trials honestly.",
    giftExpression: "Decisive voice, fearless advocacy, strategic poise under critique.",
    shadowWarning: "Exhausting struggle if you battle shadow enemies externally.",
    hdLensNote:
      "Located in Gemini Gate 12/35 arc, Bellatrix turns hard-earned wisdom into articulate leadership.",
  },
  {
    id: "POLARIS",
    name: "Polaris",
    swissLookupName: "Polaris",
    designation: "α Ursae Minoris",
    constellation: "Ursa Minor",
    magnitude: 2.02,
    spectralType: "F7 Ib Cepheid Triple",
    j2000TropicalLonDeg: 88.578,
    group: "BEHENIAN",
    groupLabel: "Pole Star (Compass Anchor)",
    planetaryNature: "Saturn / Venus",
    overviewExplanation:
      "Current North Celestial Pole star (~28°34' Gemini), Polaris confers unshakeable moral compass, reliability as a guide for others, and long-horizon patience.",
    giftExpression: "Serving as a trusted fixed reference point amid changing collective tides.",
    shadowWarning: "Bearing excessive responsibility for keeping everyone else oriented.",
    hdLensNote:
      "Anchoring Gate 15 (Extremes / Love of Humanity), Polaris steadies directional coherence.",
  },
  {
    id: "ALGOL",
    name: "Algol",
    swissLookupName: "Algol",
    designation: "β Persei",
    constellation: "Perseus",
    magnitude: 2.12,
    spectralType: "B8 V Eclipsing Binary",
    j2000TropicalLonDeg: 56.168,
    group: "BEHENIAN",
    groupLabel: "Classic Behenian Star (Medusa's Gaze)",
    planetaryNature: "Saturn / Jupiter",
    overviewExplanation:
      "Eclipsing binary at ~26°10' Taurus, Algol holds raw passionate kundalini energy. Misunderstood in fatalistic lore, in conscious hands Algol fuels fierce honesty, healing protection, and unstoppable creative power.",
    giftExpression: "Unflinching truth-telling, fierce artistic or therapeutic depth, magnetic focus.",
    shadowWarning: "Suppressed rage erupting sideways or clinging to rigid vindication.",
    hdLensNote:
      "Residing in Taurus Gate 8/20 transition (~26° ♉), Algol empowers authentic individual contribution when clean of anger.",
  },
  {
    id: "ALCYONE",
    name: "Alcyone",
    swissLookupName: "Alcyone",
    designation: "η Tauri",
    constellation: "Taurus (Pleiades)",
    magnitude: 2.87,
    spectralType: "B7 IIIe (Blue Giant)",
    j2000TropicalLonDeg: 59.993,
    group: "BEHENIAN",
    groupLabel: "Behenian Star (Heart of the Pleiades · Kṛttikā)",
    planetaryNature: "Moon / Mars",
    overviewExplanation:
      "Brightest gem of the Seven Sisters (~0°00' Gemini), Alcyone links deep mysticism, ancestral mourning transformed into compassion, and penetrating inner sight.",
    giftExpression: "Luminous empathy, clear contemplative sight, serene moral leadership.",
    shadowWarning: "Over-identifying with sorrow or turning judgmental under emotional strain.",
    hdLensNote:
      "Marking the Taurus–Gemini Gate 20/16 threshold, Alcyone awakens contemplative awareness in the present now.",
  },
  {
    id: "ALPHECCA",
    name: "Alphecca",
    swissLookupName: "Alphecca",
    designation: "α Coronae Borealis",
    constellation: "Corona Borealis",
    magnitude: 2.24,
    spectralType: "A0 V Eclipsing Binary",
    j2000TropicalLonDeg: 222.288,
    group: "BEHENIAN",
    groupLabel: "Behenian Star (Gemma · Northern Crown)",
    planetaryNature: "Venus / Mercury",
    overviewExplanation:
      "The Jewel of the Northern Crown (~12°17' Scorpio), Alphecca bestows quiet artistic prestige, refined sensitivity, and earned honors through faithful craft.",
    giftExpression: "Cultured grace, quiet poise, recognition arriving naturally without self-promotion.",
    shadowWarning: "Passive-aggressive retreat or avoiding necessary friction.",
    hdLensNote:
      "Inside Scorpio Gate 1/43, Alphecca crowns individual insight with composed creative dignity.",
  },
  {
    id: "ZUBENELGENUBI",
    name: "Zubenelgenubi",
    swissLookupName: "Zubenelgenubi",
    designation: "α Librae",
    constellation: "Libra",
    magnitude: 2.75,
    spectralType: "A3 IV Multiple",
    j2000TropicalLonDeg: 225.076,
    group: "BEHENIAN",
    groupLabel: "Southern Scale (Viśākhā)",
    planetaryNature: "Saturn / Mars",
    overviewExplanation:
      "Southern Pan of the Scales (~15°05' Scorpio), Zubenelgenubi governs social reform, civic restitution, and service toward causes greater than personal gain.",
    giftExpression: "Principled advocacy, repairing unfair imbalances, community catalysis.",
    shadowWarning: "Self-sacrificing martyrdom or bitterness when reform moves slowly.",
    hdLensNote:
      "Near Gate 43/14 cusp in Scorpio, Zubenelgenubi calibrates breakthrough insight to communal fairness.",
  },
  {
    id: "SCHEAT",
    name: "Scheat",
    swissLookupName: "Scheat",
    designation: "β Pegasi",
    constellation: "Pegasus",
    magnitude: 2.42,
    spectralType: "M2.5 II-III Red Giant",
    j2000TropicalLonDeg: 359.369,
    group: "FIRST_MAG",
    groupLabel: "Notable Star (Pegasus Shoulder · 29° Pisces)",
    planetaryNature: "Mars / Mercury",
    overviewExplanation:
      "At ~29°22' Pisces right before the vernal equinox, Scheat accompanies restless brilliance, avant-garde thinking, and sudden shifts of fortune demanding calm resilience.",
    giftExpression: "Original literary/scientific breakthroughs, emotional candor, courageous honesty.",
    shadowWarning: "Turbulent extremes or feeling swept off balance by collective crises.",
    hdLensNote:
      "Anchoring Pisces' Gate 25 (Innocence / Universal Love) threshold, Scheat pairs inventive intellect with grounded presence.",
  },
  {
    id: "GALACTIC_CENTER",
    name: "Galactic Center",
    swissLookupName: "Galactic Center",
    designation: "Sagittarius A*",
    constellation: "Sagittarius",
    magnitude: 999,
    spectralType: "Supermassive Milky Way Core",
    j2000TropicalLonDeg: 266.842,
    group: "GALACTIC",
    groupLabel: "Galactic Anchor (Milky Way Hub)",
    planetaryNature: "Jupiter / Uranus",
    overviewExplanation:
      "Gravity and radiation hub of our entire Milky Way (~26°51' Sagittarius), the Galactic Center radiates big-picture paradigm synthesis, cosmic curiosity, and broadcast clarity.",
    giftExpression: "Seeing sweeping cross-cultural architectures, effortless philosophical bandwidth.",
    shadowWarning: "Intellectual arrogance or mistaking cosmic inspiration for personal infallibility.",
    hdLensNote:
      "Sitting in Gate 11 (Peace / Ideas) inside Sagittarius, it acts as a galactic antenna for conceptual transmission.",
  },
  {
    id: "GREAT_ATTRACTOR",
    name: "Great Attractor",
    swissLookupName: "Great Attractor",
    designation: "Norma Cluster Core",
    constellation: "Triangulum Australe / Norma",
    magnitude: 999,
    spectralType: "Laniakea Supercluster Gravity Anomaly",
    j2000TropicalLonDeg: 253.945,
    group: "GALACTIC",
    groupLabel: "Extragalactic Anchor (Cosmological Pull)",
    planetaryNature: "Uranus / Pluto",
    overviewExplanation:
      "Sitting near ~14° Sagittarius, the Great Attractor pulls hundreds of thousands of galaxies—symbolizing magnetic destiny trajectories, radical tolerance, and silent gravitas.",
    giftExpression: "Unforced magnetism, holding opposing perspectives without polarization.",
    shadowWarning: "Chronic restlessness, feeling pulled everywhere yet anchored nowhere.",
    hdLensNote:
      "Anchored in Gate 9/5 Sagittarius arc (~14° ♐), it magnetizes laser focus toward vast long-term trajectories.",
  },
];
