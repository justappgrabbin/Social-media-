import type { PlanetBodyId } from "./hdModels";

export interface RawLineEntry {
  line: number;
  title: string;
  exaltedPlanet: PlanetBodyId;
  exaltedNote: string;
  detrimentPlanet: PlanetBodyId;
  detrimentNote: string;
}

export const LINE_CATALOG: Record<number, RawLineEntry[]> = {
  "1": [
    {
      "line": 1,
      "title": "Creation is independent of will",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Timing patience lets original form mature organically.",
      "detrimentPlanet": "URANUS",
      "detrimentNote": "Restless forcing destabilizes creative inception."
    },
    {
      "line": 2,
      "title": "Love is light",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Harmonious attraction draws receptive timing.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Impatient desire chases attention before readiness."
    },
    {
      "line": 3,
      "title": "The energy to sustain creative work",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Vital persistence carries creative fuel forward.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Material heaviness stalls spontaneous direction."
    },
    {
      "line": 4,
      "title": "Aloneness as the medium of creativity",
      "exaltedPlanet": "EARTH",
      "exaltedNote": "Grounded solitude protects uncorrupted direction.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Over-expansion dilutes unique creative purpose."
    },
    {
      "line": 5,
      "title": "The energy to attract society",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Charismatic vitality commands external resonance.",
      "detrimentPlanet": "URANUS",
      "detrimentNote": "Eccentric rebellion alienates natural allies."
    },
    {
      "line": 6,
      "title": "Objectivity",
      "exaltedPlanet": "EARTH",
      "exaltedNote": "Clarity of form aligns clear self-expression.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Compulsive self-doubt clouds clear witnessing."
    }
  ],
  "2": [
    {
      "line": 1,
      "title": "Intuition",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Aesthetic receptivity senses true directional harmony.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Brash impulse ignores subtle receptive cues."
    },
    {
      "line": 2,
      "title": "Genius",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Disciplined inner knowing anchors natural alignment.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Over-efforting blocks spontaneous unlearned flow."
    },
    {
      "line": 3,
      "title": "Patience",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Trusting receptive timing expands natural abundance.",
      "detrimentPlanet": "URANUS",
      "detrimentNote": "Premature pivoting breaks directional gestation."
    },
    {
      "line": 4,
      "title": "Secretiveness",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Discreet stewardship safeguards direction until ripe.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Combative guarding breeds unnecessary suspicion."
    },
    {
      "line": 5,
      "title": "Intelligent application",
      "exaltedPlanet": "MERCURY",
      "exaltedNote": "Articulate discernment guides shared resources.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Over-practical rigidity misses higher synthesis."
    },
    {
      "line": 6,
      "title": "Fixation",
      "exaltedPlanet": "MERCURY",
      "exaltedNote": "Sharp analytical focus tracks existential direction.",
      "detrimentPlanet": "SATURN",
      "detrimentNote": "Stubborn narrowness resists corrective feedback."
    }
  ],
  "3": [
    {
      "line": 1,
      "title": "Synthesis",
      "exaltedPlanet": "EARTH",
      "exaltedNote": "Grounded patience sorts confusion into workable structure.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Mental restlessness amplifies early-stage chaos."
    },
    {
      "line": 2,
      "title": "Immaturity",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Honest acknowledgment of inexperience invites support.",
      "detrimentPlanet": "URANUS",
      "detrimentNote": "Unregulated impulsivity repeats trial-and-error shocks."
    },
    {
      "line": 3,
      "title": "Survival",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Adaptive grace finds allies through initial turmoil.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Fatalistic despair abandons emerging order."
    },
    {
      "line": 4,
      "title": "Charisma",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Magnetic inspiration attracts support in ambiguity.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Over-aggressive pushing exhausts formative momentum."
    },
    {
      "line": 5,
      "title": "Victimization",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Decisive action breaks entanglement in stalled disorder.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Passive endurance accepts chronic instability."
    },
    {
      "line": 6,
      "title": "Surrender",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Radiant maturity recognizes when mutation must wait.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Cynical resignation rejects genuine transformation."
    }
  ],
  "4": [
    {
      "line": 1,
      "title": "Pleasure",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Responsive intuition recognizes satisfying answers in timing.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Mechanical repetition dulls living inquiry."
    },
    {
      "line": 2,
      "title": "Acceptance",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Humble recognition of limits opens real discernment.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Defensive pride insists on unproven formulas."
    },
    {
      "line": 3,
      "title": "Irresponsibility",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Playful lightness softens harsh mental judgment.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Callous detachment ignores consequences of wrong logic."
    },
    {
      "line": 4,
      "title": "The Liar",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Candid lucidity exposes convenient self-deception.",
      "detrimentPlanet": "SATURN",
      "detrimentNote": "Calculated evasion entrenches brittle illusions."
    },
    {
      "line": 5,
      "title": "Seduction",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Generous authority offers practical, reassuring logic.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Manipulative certainty exploits collective anxiety."
    },
    {
      "line": 6,
      "title": "Excess",
      "exaltedPlanet": "MERCURY",
      "exaltedNote": "Clean disciplined restraint preserves mental balance.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Overbearing debate exhausts listeners and logic alike."
    }
  ],
  "5": [
    {
      "line": 1,
      "title": "Perseverance",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Steady vitality sustains daily rhythm despite delays.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Heavy inertia turns patience into stagnation."
    },
    {
      "line": 2,
      "title": "Inner Peace",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Relaxed trust harmonizes waiting with natural pulse.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Obsessive vigilance disrupts peaceful timing."
    },
    {
      "line": 3,
      "title": "Compulsiveness",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Imaginative surrender eases rigid clock anxiety.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Mood-driven restlessness fractures steady routines."
    },
    {
      "line": 4,
      "title": "The Hunter",
      "exaltedPlanet": "URANUS",
      "exaltedNote": "Alert originality spots emerging flow openings.",
      "detrimentPlanet": "SUN",
      "detrimentNote": "Over-dominant ego forces fixed schedules prematurely."
    },
    {
      "line": 5,
      "title": "Joy",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Celebratory ease turns natural waiting into communion.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Suspicious guardedness isolates from shared rhythm."
    },
    {
      "line": 6,
      "title": "Yielding",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Fluid surrender adapts effortlessly to cosmic timing.",
      "detrimentPlanet": "SUN",
      "detrimentNote": "Self-centered insistence resists inevitable shifts."
    }
  ],
  "6": [
    {
      "line": 1,
      "title": "Retreat",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Strategic withdrawal preserves clarity in heated conflict.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Over-analyzing retreat feeds anxious avoidance."
    },
    {
      "line": 2,
      "title": "The Guerilla",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Diplomatic timing engages friction only where fruitful.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Indiscriminate combativeness escalates minor disputes."
    },
    {
      "line": 3,
      "title": "Allegiance",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Compassionate discernment dissolves tribal division.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Manipulative loyalty demands blind compliance."
    },
    {
      "line": 4,
      "title": "Triumph",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Clear dignified leadership settles emotional turbulence.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Vindictive victory leaves lingering resentment."
    },
    {
      "line": 5,
      "title": "Arbitration",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Fair harmonic mediation restores relational trust.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Partiality and mood bias undermine mediation."
    },
    {
      "line": 6,
      "title": "The Peacemaker",
      "exaltedPlanet": "MERCURY",
      "exaltedNote": "Articulate objectivity sees beyond emotional heat.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Appeasement avoids necessary boundary clarity."
    }
  ],
  "7": [
    {
      "line": 1,
      "title": "Authoritarian",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Benevolent firmness organizes collective direction calmly.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Rigid dogma mistakes control for true leadership."
    },
    {
      "line": 2,
      "title": "The Democrat",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Inclusive attunement represents collective consensus.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Combative partisanship fractures shared support."
    },
    {
      "line": 3,
      "title": "The Anarchist",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Instinctive adaptability questions stale orthodoxy.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Hyper-critical rebellion rejects workable direction."
    },
    {
      "line": 4,
      "title": "The Abdicator",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Transparent delegation empowers ready successors.",
      "detrimentPlanet": "URANUS",
      "detrimentNote": "Erratic withdrawal abandons collective responsibility."
    },
    {
      "line": 5,
      "title": "The General",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Charismatic coordination unifies disciplined teams.",
      "detrimentPlanet": "NEPTUNE",
      "detrimentNote": "Vague idealism undermines operational command."
    },
    {
      "line": 6,
      "title": "The Administrator",
      "exaltedPlanet": "MERCURY",
      "exaltedNote": "Precise structural oversight sustains long-term order.",
      "detrimentPlanet": "URANUS",
      "detrimentNote": "Disruptive micromanagement destabilizes administration."
    }
  ],
  "8": [
    {
      "line": 1,
      "title": "Honesty",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Unfiltered sincerity draws authentic creative allies.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Clever spin undermines trust in individual style."
    },
    {
      "line": 2,
      "title": "Service",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Dignified contribution illuminates shared endeavor.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Reluctant drudgery dims natural creative radiance."
    },
    {
      "line": 3,
      "title": "The Phony",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Sensitive reflection learns authentic voice by contrast.",
      "detrimentPlanet": "SATURN",
      "detrimentNote": "Calculated imitation breeds hollow persona."
    },
    {
      "line": 4,
      "title": "Respect",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Generous recognition honors diverse contributors.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Competitive ego dismisses vital collaborators."
    },
    {
      "line": 5,
      "title": "Dharma",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Expansive integrity aligns creative example with purpose.",
      "detrimentPlanet": "SUN",
      "detrimentNote": "Inflated self-importance overshadows genuine service."
    },
    {
      "line": 6,
      "title": "Communion",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Harmonic presence inspires effortless collective unity.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Possessive attachment distorts free communion."
    }
  ],
  "9": [
    {
      "line": 1,
      "title": "Sensibility",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Deep investigative rigor penetrates tiny anomalies.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Impatient rushing skips decisive micro-details."
    },
    {
      "line": 2,
      "title": "Misery loves company",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Calm steadiness models patience in tedious work.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Exaggerated complaints scatter concentration."
    },
    {
      "line": 3,
      "title": "The Straw that breaks the camel's back",
      "exaltedPlanet": "EARTH",
      "exaltedNote": "Pragmatic pacing prevents cumulative overload.",
      "detrimentPlanet": "SUN",
      "detrimentNote": "Over-confident pushing ignores subtle strain signals."
    },
    {
      "line": 4,
      "title": "Dedication",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Nurturing persistence protects delicate process integrity.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Aggressive force damages fragile precision."
    },
    {
      "line": 5,
      "title": "Faith",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Confident vision sustains small steps toward mastery.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Cynical materialism doubts incremental discipline."
    },
    {
      "line": 6,
      "title": "Gratitude",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Responsive appreciation completes focused labor cleanly.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Obsessive dissatisfaction erases earned results."
    }
  ],
  "10": [
    {
      "line": 1,
      "title": "Modesty",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Natural dignity walks cleanly without pretense.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Self-effacing insecurity invites projection."
    },
    {
      "line": 2,
      "title": "The Hermit",
      "exaltedPlanet": "MERCURY",
      "exaltedNote": "Lucid self-reflection preserves uncompromised conduct.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Defiant isolation reacts harshly to intrusion."
    },
    {
      "line": 3,
      "title": "The Martyr",
      "exaltedPlanet": "EARTH",
      "exaltedNote": "Grounded resilience transforms missteps into wisdom.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Emotional dramatization clings to suffering."
    },
    {
      "line": 4,
      "title": "The Opportunist",
      "exaltedPlanet": "URANUS",
      "exaltedNote": "Alert originality recognizes authentic moments of timing.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Over-calculated opportunism forfeits authenticity."
    },
    {
      "line": 5,
      "title": "The Heretic",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Generous conviction models courageous authenticity.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Reckless defiance provokes needless resistance."
    },
    {
      "line": 6,
      "title": "The Role Model",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Deep self-alignment embodies living integrity.",
      "detrimentPlanet": "SATURN",
      "detrimentNote": "Performative perfectionism hides rigid fear."
    }
  ],
  "11": [
    {
      "line": 1,
      "title": "Attunement",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Quiet receptivity catches fertile emerging ideas.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Forced ideation drowns delicate insights."
    },
    {
      "line": 2,
      "title": "Rigor",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Imaginative patience tests ideas before speaking.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Combative certainty champions half-baked concepts."
    },
    {
      "line": 3,
      "title": "The Realist",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Penetrating honesty discerns fleeting from enduring.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Sentimental attachment clings to unworkable notions."
    },
    {
      "line": 4,
      "title": "The Teacher",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Accessible storytelling shares illuminating concepts.",
      "detrimentPlanet": "SUN",
      "detrimentNote": "Dogmatic lecturing centers speaker above message."
    },
    {
      "line": 5,
      "title": "The Philanthropist",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Compassionate vision channels ideas toward care.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Cynical calculation empties conceptual generosity."
    },
    {
      "line": 6,
      "title": "Adaptability",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Fluid synthesis updates concepts across eras.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Grandiose inflation overpromises conceptual reach."
    }
  ],
  "12": [
    {
      "line": 1,
      "title": "The Monk",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Serene inwardness refines poetic tone in solitude.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Restless display breaks essential quietude."
    },
    {
      "line": 2,
      "title": "Purification",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Patient restraint clears emotional noise before speech.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Sharp impatience vents unfiltered critique."
    },
    {
      "line": 3,
      "title": "Confession",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Vulnerable honesty dissolves social defensiveness.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Blunt self-righteousness shuts down dialogue."
    },
    {
      "line": 4,
      "title": "The Prophet",
      "exaltedPlanet": "EARTH",
      "exaltedNote": "Grounded voice awakens practical social readiness.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Clever rhetoric speaks out of mood alignment."
    },
    {
      "line": 5,
      "title": "The Pragmatist",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Clear authoritative speech articulates collective readiness.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Aggressive urgency alienates cautious listeners."
    },
    {
      "line": 6,
      "title": "Metamorphosis",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Radiant mutation births unexpected cultural articulation.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Heavy convention stifles original expression."
    }
  ],
  "13": [
    {
      "line": 1,
      "title": "Empathy",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Warm non-judgmental listening invites trust.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Emotional absorption blurs listener boundaries."
    },
    {
      "line": 2,
      "title": "Bigotry",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Reflective vigilance checks unexamined bias.",
      "detrimentPlanet": "SUN",
      "detrimentNote": "Proud intolerance dismisses unfamiliar voices."
    },
    {
      "line": 3,
      "title": "Pessimism",
      "exaltedPlanet": "EARTH",
      "exaltedNote": "Realistic caution honors sober historical lessons.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Disillusioned cynicism shuts heart to renewal."
    },
    {
      "line": 4,
      "title": "Fatigue",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Regenerative depth paces heavy confidential witness.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Over-accommodation drains personal vitality."
    },
    {
      "line": 5,
      "title": "The Savior",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Compassionate neutrality witnesses without rescuing.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Messianic inflation assumes another's burden."
    },
    {
      "line": 6,
      "title": "The Optimist",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Luminous perspective distills wisdom from past cycles.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Skeptical nitpicking misses enduring human gold."
    }
  ],
  "14": [
    {
      "line": 1,
      "title": "Money isn't everything",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Expansive stewardship aligns wealth with right work.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Short-term arithmetic reduces value to price."
    },
    {
      "line": 2,
      "title": "Management",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Generous enterprise multiplies capable resources.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Impatient control squanders long-horizon equity."
    },
    {
      "line": 3,
      "title": "Service",
      "exaltedPlanet": "EARTH",
      "exaltedNote": "Reliable labor anchors material prosperity.",
      "detrimentPlanet": "NEPTUNE",
      "detrimentNote": "Unbound dreaming neglects daily craft upkeep."
    },
    {
      "line": 4,
      "title": "Security",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Instinctive prudence protects core reserves wisely.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Restless speculation risks foundational stability."
    },
    {
      "line": 5,
      "title": "Arrogance",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Natural mastery commands abundance with poise.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Status vanity alienates genuine allies."
    },
    {
      "line": 6,
      "title": "Humility",
      "exaltedPlanet": "SUN",
      "exaltedNote": "True prosperity serves without ostentatious display.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Hoarding scarcity fears sharing earned fruit."
    }
  ],
  "15": [
    {
      "line": 1,
      "title": "Duty",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Gracious steadiness holds space for wide human swings.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Rigid enforcement forces uniform pace on everyone."
    },
    {
      "line": 2,
      "title": "Influence",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Authentic rhythm naturally sets the room's tempo.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Stubborn heaviness resists living collective pulse."
    },
    {
      "line": 3,
      "title": "Ego Inflation",
      "exaltedPlanet": "EARTH",
      "exaltedNote": "Humble proportion keeps extremity grounded in service.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Self-congratulatory chatter obscures quiet modesty."
    },
    {
      "line": 4,
      "title": "The Wallflower",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Quiet inclusiveness protects timing until engagement arrives.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Excessive withdrawal forfeits rightful participation."
    },
    {
      "line": 5,
      "title": "Sensitivity",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Wide compassion senses extreme societal shifts.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Compulsive dread intensifies collective extremes."
    },
    {
      "line": 6,
      "title": "Self-Defense",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Deep resilience maintains center amid external swings.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Passive pleasing compromises rhythmic integrity."
    }
  ],
  "16": [
    {
      "line": 1,
      "title": "Delusion",
      "exaltedPlanet": "EARTH",
      "exaltedNote": "Methodical reality checks catch empty enthusiasm.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Wishful hype mistakes talk for practiced skill."
    },
    {
      "line": 2,
      "title": "The Cynic",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Principled discernment tests claims with rigor.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Sarcastic dismissal blocks genuine mastery."
    },
    {
      "line": 3,
      "title": "Independence",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Self-directed rhythm refines talent through steady trials.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Erratic defiance abandons disciplined repetition."
    },
    {
      "line": 4,
      "title": "The Leader",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Enthusiastic mentorship inspires collective craft.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Impatient command demands mastery without support."
    },
    {
      "line": 5,
      "title": "The Grinch",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Penetrating realism detects hollow public spectacle.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Moody skepticism dampens healthy morale."
    },
    {
      "line": 6,
      "title": "Gullibility",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Open wonder recognizes genuine creative breakthroughs.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Unchecked optimism overlooks missing skill."
    }
  ],
  "17": [
    {
      "line": 1,
      "title": "Openness",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Dynamic curiosity welcomes diverse conceptual models.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Complacent bias defends comfortable assumptions."
    },
    {
      "line": 2,
      "title": "Discrimination",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Clear rational criteria separate signal from noise.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Moody prejudice colors objective testing."
    },
    {
      "line": 3,
      "title": "Understanding",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Investigative depth refines logic under scrutiny.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Dogmatic attachment clings to disproven frames."
    },
    {
      "line": 4,
      "title": "The Personnel Manager",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Incisive perception places the right logic where needed.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Over-broad idealism misreads concrete competence."
    },
    {
      "line": 5,
      "title": "No Human is an Island",
      "exaltedPlanet": "URANUS",
      "exaltedNote": "Original organization weaves independent thinkers together.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Combative rigidity insists on solitary correctness."
    },
    {
      "line": 6,
      "title": "The Bodhisattva",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Compassionate patience offers perspective without forcing.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Self-righteous preaching mistakes certainty for wisdom."
    }
  ],
  "18": [
    {
      "line": 1,
      "title": "Conservatism",
      "exaltedPlanet": "EARTH",
      "exaltedNote": "Steady care preserves foundational patterns while fixing flaws.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Lax optimism overlooks creeping structural decay."
    },
    {
      "line": 2,
      "title": "Terminal Disease",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Fearless diagnosis confronts systemic spoilage early.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Anxious helplessness avoids necessary correction."
    },
    {
      "line": 3,
      "title": "The Zealot",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Subtle discernment softens blind perfectionist crusades.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Overbearing righteousness burns allies in critique."
    },
    {
      "line": 4,
      "title": "The Incompetent",
      "exaltedPlanet": "EARTH",
      "exaltedNote": "Humble practicality repairs mistakes through patient labor.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Clever excuses mask unresolved technical flaws."
    },
    {
      "line": 5,
      "title": "Therapy",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Mature accountability restores healthy functioning steadily.",
      "detrimentPlanet": "URANUS",
      "detrimentNote": "Rebellious shortcuts destabilize lasting healing."
    },
    {
      "line": 6,
      "title": "Buddhahood",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Crisp vitality perfects form without lingering blame.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Restless dissatisfaction spoils serene mastery."
    }
  ],
  "19": [
    {
      "line": 1,
      "title": "Interdependence",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Dignified sensitivity honors mutual tribal needs.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Clinging dependency demands constant reassurance."
    },
    {
      "line": 2,
      "title": "Service",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Generous attunement nourishes close community.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Transactional affection withholds care unless repaid."
    },
    {
      "line": 3,
      "title": "Dedication",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Warm devotion sustains intimate tribal loyalty.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Over-sensitive withdrawal punishes minor slights."
    },
    {
      "line": 4,
      "title": "The Team Player",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Energetic cooperation advances shared security.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Passive compliance avoids honest resource talks."
    },
    {
      "line": 5,
      "title": "Sacrifice",
      "exaltedPlanet": "EARTH",
      "exaltedNote": "Balanced stewardship limits giving to sustainable bounds.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Extravagant self-denial breeds silent martyrdom."
    },
    {
      "line": 6,
      "title": "The Recluse",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Spacious perspective chooses right tribal sanctuary.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Prickly isolation rejects genuine support."
    }
  ],
  "20": [
    {
      "line": 1,
      "title": "Superficiality",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Light immediacy reflects the moment without heaviness.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Scattered distraction misses present depth."
    },
    {
      "line": 2,
      "title": "The Dogmatist",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Graceful articulation frames immediate awareness clearly.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Reactive defensiveness repeats rigid slogans."
    },
    {
      "line": 3,
      "title": "Self-Awareness",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Luminous self-observation keeps expression honest.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Mechanical habit speaks without awake presence."
    },
    {
      "line": 4,
      "title": "Application",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Generous action translates present insight into deeds.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Endless commentary delays tangible expression."
    },
    {
      "line": 5,
      "title": "Realism",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Disciplined containment focuses truth cleanly in action.",
      "detrimentPlanet": "URANUS",
      "detrimentNote": "Erratic expression shocks without grounding."
    },
    {
      "line": 6,
      "title": "Wisdom",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Harmonious stillness speaks only when aligned with life.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Over-intellectual chatter dilutes quiet presence."
    }
  ],
  "21": [
    {
      "line": 1,
      "title": "Warning",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Decisive strength confronts boundary threats directly.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Anxious hesitation invites resource encroachment."
    },
    {
      "line": 2,
      "title": "Might is Right",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Executive vigor claims necessary material control.",
      "detrimentPlanet": "NEPTUNE",
      "detrimentNote": "Fuzzy boundaries forfeit rightful authority."
    },
    {
      "line": 3,
      "title": "Powerlessness",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Humility recognizes where force cannot prevail.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Over-extending control invites humiliating reversal."
    },
    {
      "line": 4,
      "title": "Strategy",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Broad foresight negotiates durable resource alliances.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Stiff territoriality misses strategic compromise."
    },
    {
      "line": 5,
      "title": "Objectivity",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Fair proportion governs resources with clear detachment.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Compulsive micromanagement breeds deep distrust."
    },
    {
      "line": 6,
      "title": "Chaos",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Transformative poise restores order amid systemic disruption.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Indulgent avoidance lets disorder compound."
    }
  ],
  "22": [
    {
      "line": 1,
      "title": "Second-Class Ticket",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Graceful patience accepts quiet seating without bitterness.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Prickly resentment spoils social poise."
    },
    {
      "line": 2,
      "title": "Charm School",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Natural warmth radiates effortless social elegance.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Showy exaggeration reveals hollow manners."
    },
    {
      "line": 3,
      "title": "The Enchanter",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Disciplined restraint keeps emotional allure honest.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Impulsive seduction entangles careless moods."
    },
    {
      "line": 4,
      "title": "Sensitivity",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Subtle empathy attunes social timing to real mood.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Abrasive bluntness ruptures delicate rapport."
    },
    {
      "line": 5,
      "title": "Directness",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Generous candor cuts through polite pretense cleanly.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Sharp aggression turns openness into wound."
    },
    {
      "line": 6,
      "title": "Maturity",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Dignified poise embodies quiet grace across every season.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Restless impatience ruins ripened elegance."
    }
  ],
  "23": [
    {
      "line": 1,
      "title": "Proselytization",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Generous clarity shares rare insights patiently.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Aggressive persuasion provokes immediate rejection."
    },
    {
      "line": 2,
      "title": "Self-Defense",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Measured articulation protects mutative insight wisely.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Defensive insecurity mutates into reactive silence."
    },
    {
      "line": 3,
      "title": "Individuality",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Uncorrupted authenticity stands clearly by its own knowing.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Compulsive isolation refuses clear dialogue."
    },
    {
      "line": 4,
      "title": "Fragmentation",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Luminous synthesis simplifies shockingly original ideas.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Disconnected fragments confuse rather than illuminate."
    },
    {
      "line": 5,
      "title": "Assimilation",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Practical bridge-building translates novelty for society.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Mood-driven obscurity alienates ordinary listeners."
    },
    {
      "line": 6,
      "title": "Fusion",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Vital embodiment integrates knowing into lived action.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Broad abstraction floats away from practical truth."
    }
  ],
  "24": [
    {
      "line": 1,
      "title": "The Sin of Omission",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Lucid introspection catches subtle mental blind spots.",
      "detrimentPlanet": "NEPTUNE",
      "detrimentNote": "Hazy denial glosses over recurring gaps."
    },
    {
      "line": 2,
      "title": "Recognition",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Quiet receptivity notices when genuine insight returns.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Restless impatience abandons reflection too early."
    },
    {
      "line": 3,
      "title": "The Addict",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Self-compassion redirects repetitive mental loops.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Obsessive indulgence repeats unproductive rumination."
    },
    {
      "line": 4,
      "title": "The Hermit",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Patient stillness incubates enduring conceptual renewal.",
      "detrimentPlanet": "NEPTUNE",
      "detrimentNote": "Drifting escapism confuses isolation with insight."
    },
    {
      "line": 5,
      "title": "Confession",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Gentle candor voices returning doubts for fresh clarity.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Self-punishing criticism hardens mental guilt."
    },
    {
      "line": 6,
      "title": "The Gift Horse",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Grateful alertness recognizes quiet turning points.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Suspicious over-analysis rejects fresh beginnings."
    }
  ],
  "25": [
    {
      "line": 1,
      "title": "Selflessness",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Pure universal compassion acts without calculating reward.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Clever self-interest disguises motive as charity."
    },
    {
      "line": 2,
      "title": "The Existentialist",
      "exaltedPlanet": "MERCURY",
      "exaltedNote": "Clear presence meets each instant fresh and unburdened.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Restless agitation rejects simple being."
    },
    {
      "line": 3,
      "title": "Sensibility",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Courageous innocence rises after unexpected shock.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Bitterness after trauma hardens the spiritual heart."
    },
    {
      "line": 4,
      "title": "Survival",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Gentle poise endures harsh trial without losing humanity.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Naive denial underestimates existential risk."
    },
    {
      "line": 5,
      "title": "Recuperation",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Restorative grace heals shock through patient kindness.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Impatient overreach reopens unhealed strain."
    },
    {
      "line": 6,
      "title": "Ignorance",
      "exaltedPlanet": "EARTH",
      "exaltedNote": "Grounded realism avoids blind false innocence.",
      "detrimentPlanet": "URANUS",
      "detrimentNote": "Detached eccentricity invites avoidable crisis."
    }
  ],
  "26": [
    {
      "line": 1,
      "title": "A Bird in the Hand",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Subtle instinct senses real reserves before wagering.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Reckless gambling squanders tangible gains."
    },
    {
      "line": 2,
      "title": "The Lessons of History",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Luminous memory distills collective trial into strength.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Cynical spin distorts facts to protect pride."
    },
    {
      "line": 3,
      "title": "Influence",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Charismatic conviction persuades through real proof.",
      "detrimentPlanet": "SATURN",
      "detrimentNote": "Calculated manipulation exploits tribal loyalty."
    },
    {
      "line": 4,
      "title": "Censorship",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Discerning protection shields sensitive tribal truth.",
      "detrimentPlanet": "SATURN",
      "detrimentNote": "Authoritarian suppression hides accountability."
    },
    {
      "line": 5,
      "title": "Adaptability",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Agile willpower pivots cleanly to preserve value.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Complacent comfort misses vital tactical shifts."
    },
    {
      "line": 6,
      "title": "Authority",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Earned integrity embodies trustworthy stewardship.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Fickle ambition undermines credible command."
    }
  ],
  "27": [
    {
      "line": 1,
      "title": "Selfishness",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Radiant self-care ensures genuine surplus to nourish others.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Grasping hoarding starves natural generosity."
    },
    {
      "line": 2,
      "title": "Self-Sufficiency",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Instinctive care attends quietly to real daily needs.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Combative refusal of help isolates needlessly."
    },
    {
      "line": 3,
      "title": "Greed",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Transformative honesty curbs insatiable appetite.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Aggressive accumulation drains communal well-being."
    },
    {
      "line": 4,
      "title": "Generosity",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Wise abundance distributes nourishment where it thrives.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Self-centered giving seeks owed gratitude."
    },
    {
      "line": 5,
      "title": "The Executor",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Stewarding authority allocates communal resources fairly.",
      "detrimentPlanet": "SATURN",
      "detrimentNote": "Over-cautious control bottlenecks vital aid."
    },
    {
      "line": 6,
      "title": "Wariness",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Attentive discernment senses when care is exploited.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Paranoid distrust seals off warm community."
    }
  ],
  "28": [
    {
      "line": 1,
      "title": "Preparation",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Vibrant readiness tests purpose before high risk.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Over-cautious hesitation forfeits meaningful stakes."
    },
    {
      "line": 2,
      "title": "Shaking Hands with the Devil",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Lucid integrity rejects hollow shortcuts in struggle.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Opportunistic compromise trades purpose for ease."
    },
    {
      "line": 3,
      "title": "Adventurism",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Sober realism disciplines bold existential leaps.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Reckless thrill-chasing courts unexamined ruin."
    },
    {
      "line": 4,
      "title": "Holding On",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Principled persistence stands firm through darkness.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Clever rationalizations betray deep conviction."
    },
    {
      "line": 5,
      "title": "Treachery",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Unflinching honesty roots out self-betrayal.",
      "detrimentPlanet": "SUN",
      "detrimentNote": "Inflated ego sacrifices allies to win struggle."
    },
    {
      "line": 6,
      "title": "Blaze of Glory",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Deep acceptance embraces fleeting life with fierce love.",
      "detrimentPlanet": "NEPTUNE",
      "detrimentNote": "Escapist melodrama flees present struggle."
    }
  ],
  "29": [
    {
      "line": 1,
      "title": "The Draftee",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Courageous engagement leaps when called, learning in motion.",
      "detrimentPlanet": "NEPTUNE",
      "detrimentNote": "Foggy compliance says yes without awareness."
    },
    {
      "line": 2,
      "title": "Assessment",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Clear honesty weighs real capacity before saying yes.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Flattery or people-pleasing prompts overcommitment."
    },
    {
      "line": 3,
      "title": "Evaluation",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Tenacious energy learns from repeated deep trials.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Careless optimism dives into identical traps."
    },
    {
      "line": 4,
      "title": "Directness",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Steady integrity keeps clean simple yes/no bounds.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Indirect accommodation entangles messy obligations."
    },
    {
      "line": 5,
      "title": "Overreach",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Self-respect honors finite limits amid high demand.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Exhausted martyrdom refuses to pause."
    },
    {
      "line": 6,
      "title": "Confusion",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Vigorous presence pulls through murky commitments.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Blithely ignoring danger compounds entanglement."
    }
  ],
  "30": [
    {
      "line": 1,
      "title": "Composure",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Dignified serenity holds fiery longing without panic.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Exaggerated longing burns through emotional poise."
    },
    {
      "line": 2,
      "title": "Pragmatism",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Clear realism channels desire toward workable steps.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Hot impatience tries forcing instant fulfillment."
    },
    {
      "line": 3,
      "title": "Resignation",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Deep acceptance lets unmet expectations compost into wisdom.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Dramatic despair clings to vanished fantasies."
    },
    {
      "line": 4,
      "title": "Burnout",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Regenerative pacing protects emotional fire from ash.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Over-indulgent chasing exhausts vitality prematurely."
    },
    {
      "line": 5,
      "title": "Irony",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Humorous perspective laughs gently at fate's twists.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Bitter sarcasm weaponizes disappointment."
    },
    {
      "line": 6,
      "title": "Enforcement",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Disciplined fire directs passion with clean boundary.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Mood-driven flares destabilize shared experience."
    }
  ],
  "31": [
    {
      "line": 1,
      "title": "Manifestation",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Radiant sincerity voices collective direction naturally.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Heavy calculation blocks effortless influence."
    },
    {
      "line": 2,
      "title": "Arrogance",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Expanded humility checks lone ego before leading.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Clever disdain isolates natural voice from allies."
    },
    {
      "line": 3,
      "title": "Selectivity",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Discerning clarity chooses right timing and company.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Indiscriminate rallying dilutes focus and credibility."
    },
    {
      "line": 4,
      "title": "Intent",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Attentive sensitivity aligns leadership with tribal pulse.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Forceful agenda provokes quiet mutiny."
    },
    {
      "line": 5,
      "title": "Self-Righteousness",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Penetrating honesty purges inflated moralizing.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Emotional defensiveness doubles down on false claims."
    },
    {
      "line": 6,
      "title": "Application",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Exemplary consistency grounds words in visible proof.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Shifting promises erode collective trust."
    }
  ],
  "32": [
    {
      "line": 1,
      "title": "Conservation",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Discerning alertness respects enduring foundations.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Restless disruption breaks viable long-term rhythm."
    },
    {
      "line": 2,
      "title": "Restraint",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Balanced patience holds enterprise steady under uncertainty.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Speculative excess gambles proven continuity."
    },
    {
      "line": 3,
      "title": "Lack of Continuity",
      "exaltedPlanet": "MERCURY",
      "exaltedNote": "Adaptive realism recognizes fleeting phases cleanly.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Over-optimistic distraction abandons worthwhile builds."
    },
    {
      "line": 4,
      "title": "Right is Might",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Principled stamina upholds value until transformation lands.",
      "detrimentPlanet": "SATURN",
      "detrimentNote": "Stubborn defensiveness resists legitimate evolution."
    },
    {
      "line": 5,
      "title": "Flexibility",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Intuitive responsiveness adapts steadily to shifts.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Brittle aggression snaps under changing conditions."
    },
    {
      "line": 6,
      "title": "Tranquility",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Deep equanimity endures turbulence without flinching.",
      "detrimentPlanet": "NEPTUNE",
      "detrimentNote": "Passive drift mistakes numbness for calm stability."
    }
  ],
  "33": [
    {
      "line": 1,
      "title": "Avoidance",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Dignified retreat steps back consciously to distill insight.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Combative flight hides fear behind bluster."
    },
    {
      "line": 2,
      "title": "Surrender",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Wise humility releases untenable struggles gracefully.",
      "detrimentPlanet": "NEPTUNE",
      "detrimentNote": "Hazy evasion avoids facing finished cycles."
    },
    {
      "line": 3,
      "title": "Spirit",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Moral buoyancy turns quiet retreat into strength.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Angry brooding replays past defeats."
    },
    {
      "line": 4,
      "title": "Dignity",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Depth and poise preserve self-respect during silence.",
      "detrimentPlanet": "NEPTUNE",
      "detrimentNote": "Self-pitying isolation distorts private reflection."
    },
    {
      "line": 5,
      "title": "Timing",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Penetrating discernment knows exactly when to share story.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Premature boasting spills raw lessons too soon."
    },
    {
      "line": 6,
      "title": "Disassociation",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Lucid objectivity harvests pure story beyond ego.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Cold detachment forgets lived human warmth."
    }
  ],
  "34": [
    {
      "line": 1,
      "title": "The Bully",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Disciplined strength channels raw power cleanly.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Domineering force overwhelms fragile surroundings."
    },
    {
      "line": 2,
      "title": "Momentum",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Focused vitality moves autonomously without needing praise.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Complacent vanity stalls powerful initiative."
    },
    {
      "line": 3,
      "title": "Machismo",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Measured endurance respects sustainable pacing.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Boastful over-explanation masks reactive power."
    },
    {
      "line": 4,
      "title": "Triumph",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Aligned response unlocks effortless sovereign force.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Uninvited lunging wastes peak stamina."
    },
    {
      "line": 5,
      "title": "Annihilation",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Clear boundary power ends draining interference cleanly.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Emotional reaction escalates trivial frictions."
    },
    {
      "line": 6,
      "title": "Common Sense",
      "exaltedPlanet": "EARTH",
      "exaltedNote": "Grounded realism applies power only where useful.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Excessive showmanship wastes vital energy."
    }
  ],
  "35": [
    {
      "line": 1,
      "title": "Humility",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Graceful patience welcomes unfamiliar cycles lightly.",
      "detrimentPlanet": "NEPTUNE",
      "detrimentNote": "Vague longing ignores real starting work."
    },
    {
      "line": 2,
      "title": "Creative Block",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Reflective taste senses true creative readiness.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Moody impatience forces hollow novelty."
    },
    {
      "line": 3,
      "title": "Collaboration",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Expansive goodwill shares discovery generously.",
      "detrimentPlanet": "SUN",
      "detrimentNote": "Self-centered hunger hogs experiential credit."
    },
    {
      "line": 4,
      "title": "Hunger",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Fresh curiosity explores unfamiliar horizons openly.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Restless craving discards lessons mid-journey."
    },
    {
      "line": 5,
      "title": "Altruism",
      "exaltedPlanet": "MERCURY",
      "exaltedNote": "Articulate reflection serves others through lived experience.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Self-important lecturing obscures humble story."
    },
    {
      "line": 6,
      "title": "Rectification",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Sober maturity recognizes errors and settles down.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Defiant restlessness refuses hard-won lessons."
    }
  ],
  "36": [
    {
      "line": 1,
      "title": "Resistance",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Vigorous honesty faces emotional turbulence directly.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "False optimism glosses over real crisis."
    },
    {
      "line": 2,
      "title": "Support",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Compassionate steadiness aids allies inside storms.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Emotional overwhelm rescues inconsistently."
    },
    {
      "line": 3,
      "title": "Transition",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Resilient depth learns rapidly through emotional disruption.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Careless denial ignores obvious turning points."
    },
    {
      "line": 4,
      "title": "Espionage",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Subtle discernment detects unspoken instability safely.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Anxious paranoia manufactures hidden crisis."
    },
    {
      "line": 5,
      "title": "The Underground",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Resourceful calm endures prolonged eclipse faithfully.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Nervous gossip destabilizes delicate alliances."
    },
    {
      "line": 6,
      "title": "Justice",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Ethical fairness restores light after painful cycles.",
      "detrimentPlanet": "SATURN",
      "detrimentNote": "Bitter rigor punishes past mistakes endlessly."
    }
  ],
  "37": [
    {
      "line": 1,
      "title": "The Mother / Father",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Warm care holds family bonds in steady kindness.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Over-strict duty turns love into cold obligation."
    },
    {
      "line": 2,
      "title": "Responsibility",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Generous stewardship carries shared domestic weight.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Calculated accounting keeps score of favors."
    },
    {
      "line": 3,
      "title": "Evenhandedness",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Fair proportion honors every member's rightful share.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Petty squabbling fractures household peace."
    },
    {
      "line": 4,
      "title": "Leadership by Example",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Attentive sensitivity nurtures tribal harmony naturally.",
      "detrimentPlanet": "SATURN",
      "detrimentNote": "Heavy authoritarian rules crush communal warmth."
    },
    {
      "line": 5,
      "title": "Love",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Devoted affection cements enduring mutual loyalty.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Jealous volatility destabilizes trusted circles."
    },
    {
      "line": 6,
      "title": "Purpose",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Harmonious spirit unifies family through shared meaning.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Over-pragmatic skepticism reduces kin to utility."
    }
  ],
  "38": [
    {
      "line": 1,
      "title": "Qualification",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Intuitive focus picks only struggles worth fighting.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Scattershot defiance fights every passing shadow."
    },
    {
      "line": 2,
      "title": "Politeness",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Deep restraint preserves strength during disagreement.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Passive-aggressive deference breeds silent resentment."
    },
    {
      "line": 3,
      "title": "Alliance",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Luminous purpose draws resilient allies in adversity.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Rigid stubbornness refuses mutual backup."
    },
    {
      "line": 4,
      "title": "Investigation",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Probing grit uncovers hidden truth beneath resistance.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Reckless confrontation charges blindly."
    },
    {
      "line": 5,
      "title": "Alienation",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Disciplined independence endures temporary solitude calmly.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Bitter defiance alienates willing allies."
    },
    {
      "line": 6,
      "title": "Misunderstanding",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Transformative clarity reframes friction into meaning.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Stiff pride refuses constructive reconciliation."
    }
  ],
  "39": [
    {
      "line": 1,
      "title": "Disengagement",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Quick agility steps cleanly out of stagnant tension.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Sarcastic quips linger inside drained rooms."
    },
    {
      "line": 2,
      "title": "Confrontation",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Intuitive timing sparks emotional depth safely.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Blunt provocation fractures tender trust."
    },
    {
      "line": 3,
      "title": "Responsibility",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Generous humor accepts unintended emotional sparks.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Dense solemnity takes every reaction personally."
    },
    {
      "line": 4,
      "title": "Temperance",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Attentive feeling respects emotional boundaries during challenge.",
      "detrimentPlanet": "SUN",
      "detrimentNote": "Self-absorbed performance ignores emotional weather."
    },
    {
      "line": 5,
      "title": "Single-mindedness",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Inspired persistence pokes spirit awake quietly.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Harsh persistence irritates without awakening."
    },
    {
      "line": 6,
      "title": "The Troubleshooter",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Empathetic sharpness unlocks genuine mood breakthroughs.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Combative nitpicking stalls true release."
    }
  ],
  "40": [
    {
      "line": 1,
      "title": "Recuperation",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Honest rest restores willpower cleanly after tribal toil.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Restless guilt denies essential solitary recharge."
    },
    {
      "line": 2,
      "title": "Resoluteness",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Dignified firmness keeps bargains without sacrificing soul.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Moody vacillation wavers on clear commitments."
    },
    {
      "line": 3,
      "title": "Humility",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Quiet depth serves tribe without demanding fanfare.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Brash boastfulness alienates loyal supporters."
    },
    {
      "line": 4,
      "title": "Organization",
      "exaltedPlanet": "URANUS",
      "exaltedNote": "Inventive clarity defines fair terms for shared work.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Aggressive pressure destabilizes team contracts."
    },
    {
      "line": 5,
      "title": "Rigidity",
      "exaltedPlanet": "URANUS",
      "exaltedNote": "Original integrity declines unfair tribal compromises.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Stubborn isolation turns boundary into wall."
    },
    {
      "line": 6,
      "title": "Decapitation",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Clear conscience walks away from corrupt bargains.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Inertia clings to broken agreements out of habit."
    }
  ],
  "41": [
    {
      "line": 1,
      "title": "Reasonableness",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Imaginative patience awaits rich timing for desire.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Restless mental calculation kills experiential spark."
    },
    {
      "line": 2,
      "title": "Caution",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Disciplined prudence vets high fantasies before leaping.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Impulsive longing dives into unready ventures."
    },
    {
      "line": 3,
      "title": "Efficiency",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Practical economy trims excess fantasies to essentials.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Emotional extravagance scatters limited drive."
    },
    {
      "line": 4,
      "title": "Correction",
      "exaltedPlanet": "EARTH",
      "exaltedNote": "Grounded feedback reshapes desire toward real form.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Complacent comfort clings to outdated dreams."
    },
    {
      "line": 5,
      "title": "Authorization",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Energetic conviction launches new experiential cycle.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Indulgent hesitation lets right timing slip."
    },
    {
      "line": 6,
      "title": "Contagion",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Measured poise shares inspiring vision responsibly.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Obsessive intensity infects others with restlessness."
    }
  ],
  "42": [
    {
      "line": 1,
      "title": "Diversification",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Lucid discernment selects experiences that expand growth.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Seductive comfort settles for shallow growth."
    },
    {
      "line": 2,
      "title": "Identification",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Radiant engagement commits whole heart to fertile work.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Superficial attachment drops projects when hard."
    },
    {
      "line": 3,
      "title": "Trial and Error",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Resilient energy pushes through messy mid-cycle lessons.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Moody regret abandons learning prematurely."
    },
    {
      "line": 4,
      "title": "The Middleman",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Nurturing stewardship holds growing alliances steady.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Polite evasion avoids pruning stagnant branches."
    },
    {
      "line": 5,
      "title": "Self-Actualization",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Wholehearted maturity blossoms as cycles conclude.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Vanity seeks applause rather than ripened fruit."
    },
    {
      "line": 6,
      "title": "Nurturing",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Tender care completes cycles so new seeds sprout.",
      "detrimentPlanet": "SATURN",
      "detrimentNote": "Controlling grip refuses natural completion."
    }
  ],
  "43": [
    {
      "line": 1,
      "title": "Patience",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Deep quiet endurance lets original insight gestate.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Restless seeking of instant acclaim dulls depth."
    },
    {
      "line": 2,
      "title": "Dedication",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Fierce commitment sustains unpopular inner knowing.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Doubtful sensitivity folds under casual skepticism."
    },
    {
      "line": 3,
      "title": "Expediency",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Focused acuity speaks insight only where impact lands.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Nervous blurting dissipates breakthrough power."
    },
    {
      "line": 4,
      "title": "The One-Track Mind",
      "exaltedPlanet": "MERCURY",
      "exaltedNote": "Razor clarity articulates eccentric breakthrough cleanly.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Over-confident expansion dismisses feedback."
    },
    {
      "line": 5,
      "title": "Progression",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Timed responsiveness shares rare breakthrough effectively.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Smooth conformity waters down radical truth."
    },
    {
      "line": 6,
      "title": "Breakthrough",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Radiant uniqueness bridges inner truth into collective shift.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Combative force breaks connection instead of minds."
    }
  ],
  "44": [
    {
      "line": 1,
      "title": "Conditions",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Sharp instinct reads hidden structural trends clearly.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Wishful comfort overlooks dangerous undercurrents."
    },
    {
      "line": 2,
      "title": "Management",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Expansive skill organizes talent around real trends.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Impatient arrogance alienates key specialists."
    },
    {
      "line": 3,
      "title": "Interference",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Vigorous presence spots & clears team friction fast.",
      "detrimentPlanet": "NEPTUNE",
      "detrimentNote": "Vague avoidance lets intrigue sabotage craft."
    },
    {
      "line": 4,
      "title": "Honesty",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Fearless candor protects group survival through truth.",
      "detrimentPlanet": "SUN",
      "detrimentNote": "Egoistic spin hides vulnerabilities to look strong."
    },
    {
      "line": 5,
      "title": "Manipulation",
      "exaltedPlanet": "URANUS",
      "exaltedNote": "Original alertness steers group dynamics transparently.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Coercive maneuvering erodes long-term loyalty."
    },
    {
      "line": 6,
      "title": "Aloofness",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Cool objectivity observes fractal history calmly.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Cold distance forfeits warm human trust."
    }
  ],
  "45": [
    {
      "line": 1,
      "title": "Canvassing",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Generous outreach builds broad material coalitions.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Pushy demands scatter potential supporters."
    },
    {
      "line": 2,
      "title": "Consensus",
      "exaltedPlanet": "URANUS",
      "exaltedNote": "Original leadership synthesizes diverse tribal aims.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Autocratic decrees fracture mutual consent."
    },
    {
      "line": 3,
      "title": "Exclusion",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Compassionate discernment guards community without cruelty.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Arbitrary rejection fuels needless tribal feuds."
    },
    {
      "line": 4,
      "title": "Direction",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Wise stewardship channels collective wealth productively.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Self-serving greed hoards shared abundance."
    },
    {
      "line": 5,
      "title": "Leadership",
      "exaltedPlanet": "URANUS",
      "exaltedNote": "Innovative authority empowers capable administrators.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Grandiose pride ignores practical feedback."
    },
    {
      "line": 6,
      "title": "Reconsideration",
      "exaltedPlanet": "URANUS",
      "exaltedNote": "Clear detachment updates failing tribal structures.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Stubborn tradition clings to exhausted rules."
    }
  ],
  "46": [
    {
      "line": 1,
      "title": "Being Discovered",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Quiet surrender keeps body poised for genuine timing.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Over-eager chasing spoils serendipitous discovery."
    },
    {
      "line": 2,
      "title": "The Prima Donna",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Natural somatic grace earns support effortlessly.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Demanding entitlement exhausts close allies."
    },
    {
      "line": 3,
      "title": "Projection",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Somatic honesty remains grounded amid others' expectations.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Restless forcing tries proving projected ideals."
    },
    {
      "line": 4,
      "title": "Impact",
      "exaltedPlanet": "EARTH",
      "exaltedNote": "Tactile consistency delivers enduring real-world presence.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Heavy intensity overwhelms delicate momentum."
    },
    {
      "line": 5,
      "title": "Pacing",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Attuned bodily rhythm sustains long ascents calmly.",
      "detrimentPlanet": "NEPTUNE",
      "detrimentNote": "Disembodied drift loses physical grounding."
    },
    {
      "line": 6,
      "title": "Integrity",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Mature stewardship respects bodily wisdom across decades.",
      "detrimentPlanet": "NEPTUNE",
      "detrimentNote": "Illusory shortcuts ignore real physical limits."
    }
  ],
  "47": [
    {
      "line": 1,
      "title": "Taking Stock",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Patient composure sorts tangled memories calmly.",
      "detrimentPlanet": "NEPTUNE",
      "detrimentNote": "Foggy overwhelm amplifies mental confusion."
    },
    {
      "line": 2,
      "title": "Ambition",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Disciplined focus pursues real comprehension steadily.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Hyper-active overthinking spins endless riddles."
    },
    {
      "line": 3,
      "title": "Self-Oppression",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Spacious kindness dissolves harsh self-judgment.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Fierce self-critique traps mind in futility."
    },
    {
      "line": 4,
      "title": "Repression",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Grounded steadiness faces uncomfortable truths safely.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Emotional avoidance buries unresolved questions."
    },
    {
      "line": 5,
      "title": "The Saint",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Compassionate clarity bears ambiguity without cynicism.",
      "detrimentPlanet": "NEPTUNE",
      "detrimentNote": "Escapist martyrdom expects cosmic rescue."
    },
    {
      "line": 6,
      "title": "Futility",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Quiet acceptance lets elusive answers ripen alone.",
      "detrimentPlanet": "SUN",
      "detrimentNote": "Proud insistence forces premature closure."
    }
  ],
  "48": [
    {
      "line": 1,
      "title": "Insignificance",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Humble patience deepens foundational skill quietly.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Anxious chatter broadcasts self-doubt loudly."
    },
    {
      "line": 2,
      "title": "Degeneracy",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Ruthless depth weeds out shallow technical shortcuts.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Comfortable laziness settles for surface polish."
    },
    {
      "line": 3,
      "title": "Incommunicado",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Reflective stillness protects depth until right invitation.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Over-explaining jargon loses anxious listeners."
    },
    {
      "line": 4,
      "title": "Restructuring",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Clear brilliance distills complex depth cleanly.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Dense clutter weighs down practical clarity."
    },
    {
      "line": 5,
      "title": "Action",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Responsive drive manifests deep solutions when called.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Doubtful hesitation delays ready mastery."
    },
    {
      "line": 6,
      "title": "Self-Fulfillment",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Gracious wisdom nurtures collective depth calmly.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Withholding insecurity hides proven talent."
    }
  ],
  "49": [
    {
      "line": 1,
      "title": "The Law of Necessity",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Ethical fairness anchors change in real human need.",
      "detrimentPlanet": "SUN",
      "detrimentNote": "Impatient dogma revolutionizes without compassion."
    },
    {
      "line": 2,
      "title": "The Last Resort",
      "exaltedPlanet": "EARTH",
      "exaltedNote": "Grounded realism exhausts peaceful remedies before break.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Vindictive obsession forces needless rupture."
    },
    {
      "line": 3,
      "title": "Popular Discontent",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Sensitive empathy channels restlessness toward care.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Explosive outrage burns healthy agreements."
    },
    {
      "line": 4,
      "title": "Platform",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Expansive principles articulate clear fair standards.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Factional aggression imposes narrow loyalty."
    },
    {
      "line": 5,
      "title": "Organization",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Responsive care distributes real support cleanly.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Rigid enforcement alienates vulnerable allies."
    },
    {
      "line": 6,
      "title": "Attraction",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Magnetic compassion invites voluntary renewal.",
      "detrimentPlanet": "SATURN",
      "detrimentNote": "Cold judgment rejects imperfect communities."
    }
  ],
  "50": [
    {
      "line": 1,
      "title": "The Immigrant",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Courageous care establishes values in new ground.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Nostalgic clinging refuses adaptive responsibility."
    },
    {
      "line": 2,
      "title": "Determination",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Clear warmth nurtures community through steady strength.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Self-indulgent comfort dodges demanding duty."
    },
    {
      "line": 3,
      "title": "Adaptability",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Attuned care updates tribal customs safely.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Smart loopholes erode foundational trust."
    },
    {
      "line": 4,
      "title": "Corruption",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Ethical rigor refuses manipulative dilution of values.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Reckless expediency breaks sacred trust."
    },
    {
      "line": 5,
      "title": "Consistency",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Dependable stewardship maintains safe standards steadily.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Volatile interference disrupts protective care."
    },
    {
      "line": 6,
      "title": "Leadership",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Compassionate authority guides tribal law gracefully.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Over-sensitive favoritism weakens shared fairness."
    }
  ],
  "51": [
    {
      "line": 1,
      "title": "Reference",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Deep inner anchoring steadies ego under shock.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Soft evasion flinches from sudden initiation."
    },
    {
      "line": 2,
      "title": "Withdrawal",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Decisive agility steps back cleanly after impact.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Nervous over-analysis freezes after surprise."
    },
    {
      "line": 3,
      "title": "Adaptation",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Resilient courage turns sudden disruption into awakening.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Blithe arrogance ignores sober impact lessons."
    },
    {
      "line": 4,
      "title": "Limitation",
      "exaltedPlanet": "URANUS",
      "exaltedNote": "Original restraint senses exact boundary of shock.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Clever pride leaps beyond true readiness."
    },
    {
      "line": 5,
      "title": "Symmetry",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Dignified presence absorbs and centers collective shock.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Wild escalation amplifies panic needlessly."
    },
    {
      "line": 6,
      "title": "Separation",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Illuminated consciousness awakens alone beyond fear.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Bitter isolation hardens heart after trauma."
    }
  ],
  "52": [
    {
      "line": 1,
      "title": "Think Before You Speak",
      "exaltedPlanet": "EARTH",
      "exaltedNote": "Patient grounding quiets restless reactivity.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Fidgety urgency leaks energy before clarity."
    },
    {
      "line": 2,
      "title": "Concern",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Warm calm focuses attention gently where needed.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Agitated worry fractures quiet concentration."
    },
    {
      "line": 3,
      "title": "Controls",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Disciplined containment steadies focus over long arcs.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Easy distraction trades focus for comfort."
    },
    {
      "line": 4,
      "title": "Self-Discipline",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Mature stillness restrains impulse to deepen logic.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Impulsive restlessness abandons quiet discipline."
    },
    {
      "line": 5,
      "title": "Explanation",
      "exaltedPlanet": "EARTH",
      "exaltedNote": "Grounded simplicity communicates centered perspective.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Heavy intensity turns stillness into brooding."
    },
    {
      "line": 6,
      "title": "Peacefulness",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Harmonious equanimity radiates effortless stillness.",
      "detrimentPlanet": "SATURN",
      "detrimentNote": "Rigid paralysis mistakes freeze for peace."
    }
  ],
  "53": [
    {
      "line": 1,
      "title": "Accumulation",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Patient receptivity gathers readiness before launch.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Urgent appetite launches unripe cycles."
    },
    {
      "line": 2,
      "title": "Momentum",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Fluid timing catches natural waves of initiation.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Premature pushing exhausts emerging starts."
    },
    {
      "line": 3,
      "title": "Practicality",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Responsive care nurtures tender starts through hurdles.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Brute forcing scars fragile beginnings."
    },
    {
      "line": 4,
      "title": "Assuredness",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Instinctive poise steadies transition without panic.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Vain hesitation stalls clear launches."
    },
    {
      "line": 5,
      "title": "Assertion",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Subtle alignment initiates shifts without friction.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Controlling dominance forces unnatural starts."
    },
    {
      "line": 6,
      "title": "Phasing",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Organic grace transitions from ending to fresh start.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Obsessive attachment blocks fresh beginnings."
    }
  ],
  "54": [
    {
      "line": 1,
      "title": "Influence",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Focused resolve builds vital alliances from humble start.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Flirtatious ambition relies on superficial charm."
    },
    {
      "line": 2,
      "title": "Discretion",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Patient timing withholds ambition until real merit shows.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Impatient grasping undermines rising reputation."
    },
    {
      "line": 3,
      "title": "Covert Interaction",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Shrewd strategic effort works quietly beneath notice.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Seductive flattery compromises authentic merit."
    },
    {
      "line": 4,
      "title": "Enlightenment/Endarkenment",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Sober realism honors spiritual & material limits alike.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Grandiose hype blurs genuine advancement."
    },
    {
      "line": 5,
      "title": "Magnanimity",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Generous leadership lifts loyal collaborators along.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Grudging rivalry clings tightly to lone rank."
    },
    {
      "line": 6,
      "title": "Selectivity",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Mature discernment commits only to worthy alliances.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Restless climbing outgrows essential integrity."
    }
  ],
  "55": [
    {
      "line": 1,
      "title": "Co-operation",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Generous emotional openness welcomes fertile seasons.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Fickle vanity withdraws at slight mood shifts."
    },
    {
      "line": 2,
      "title": "Distrust",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Warm vulnerability disarms cynical emotional guards.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Stubborn suspicion assumes hidden betrayal."
    },
    {
      "line": 3,
      "title": "Innocence",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Patient endurance weathers deep melancholy with grace.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Sharp impatience forces artificial cheer."
    },
    {
      "line": 4,
      "title": "Assimilation",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Spacious spirit weaves highs & lows into abundance.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Restless irritation fights natural mood tides."
    },
    {
      "line": 5,
      "title": "Growth",
      "exaltedPlanet": "MARS",
      "exaltedNote": "Vigorous presence transforms mood depth into creative vigor.",
      "detrimentPlanet": "SUN",
      "detrimentNote": "Ego pride hides true feeling behind bravado."
    },
    {
      "line": 6,
      "title": "Selfishness",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Discerning containment protects sacred inner mood.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Oscillating withdrawal leaves partners bewildered."
    }
  ],
  "56": [
    {
      "line": 1,
      "title": "Quality",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Intuitive tact delivers crisp evocative stories.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Sensational exaggeration cheapens lived tales."
    },
    {
      "line": 2,
      "title": "Linkage",
      "exaltedPlanet": "URANUS",
      "exaltedNote": "Original wit bridges distant worlds in speech.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Scatterbrained anecdotes drift without thread."
    },
    {
      "line": 3,
      "title": "Alienation",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Radiant honesty shares unconventional truths vividly.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Self-conscious tailoring weakens authentic voice."
    },
    {
      "line": 4,
      "title": "Expediency",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Agile responsiveness illuminates shifting moments clearly.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Glib chatter skates past real substance."
    },
    {
      "line": 5,
      "title": "Attracting Attention",
      "exaltedPlanet": "URANUS",
      "exaltedNote": "Magnetically original stories captivate listeners.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Provocative shock stunts alienate audiences."
    },
    {
      "line": 6,
      "title": "Caution",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Warm lucidity grounds sweeping tales in shared warmth.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Compulsive secrecy twists simple observations."
    }
  ],
  "57": [
    {
      "line": 1,
      "title": "Confusion",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Gentle poise respects subtle acoustic intuition in fog.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Anxious guesswork drowns quiet splenic whispers."
    },
    {
      "line": 2,
      "title": "Cleansing",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Harmonious sensitivity clears toxic residues cleanly.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Moody avoidance clings to stale environments."
    },
    {
      "line": 3,
      "title": "Acuteness",
      "exaltedPlanet": "MERCURY",
      "exaltedNote": "Razor-sharp present awareness nails subtle danger.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Over-confident distraction ignores crisp signals."
    },
    {
      "line": 4,
      "title": "The Director",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Calm clarity shares timely survival insight gracefully.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Urgent alarmism induces needless panic."
    },
    {
      "line": 5,
      "title": "Progression",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Penetrating instinct cuts cleanly to enduring safety.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Fickle fear doubts direct somatic knowing."
    },
    {
      "line": 6,
      "title": "Utilization",
      "exaltedPlanet": "URANUS",
      "exaltedNote": "Alert intuition responds instantly to shifting truth.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Brash impulse mistakes adrenaline for intuition."
    }
  ],
  "58": [
    {
      "line": 1,
      "title": "Love of Life",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Radiant joy fuels tireless healthy refinement.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Restless gloom drains enthusiasm for improvement."
    },
    {
      "line": 2,
      "title": "Perversion",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Disciplined standards keep critique constructive.",
      "detrimentPlanet": "URANUS",
      "detrimentNote": "Contrarian joylessness mocks earnest mastery."
    },
    {
      "line": 3,
      "title": "Electricity",
      "exaltedPlanet": "URANUS",
      "exaltedNote": "Bright catalytic zest sparks collective improvement.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Nervous agitation disrupts steady progress."
    },
    {
      "line": 4,
      "title": "Focusing",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Deep precision targets joy toward essential fixes.",
      "detrimentPlanet": "NEPTUNE",
      "detrimentNote": "Scattered daydreaming dilutes joyful rigor."
    },
    {
      "line": 5,
      "title": "Defense",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Warm vigilance protects hard-won communal joy.",
      "detrimentPlanet": "SUN",
      "detrimentNote": "Haughty righteousness alienates joyful allies."
    },
    {
      "line": 6,
      "title": "Carried Away",
      "exaltedPlanet": "MERCURY",
      "exaltedNote": "Lucid discernment grounds exuberance in mastery.",
      "detrimentPlanet": "NEPTUNE",
      "detrimentNote": "Intoxicated euphoria overlooks real limits."
    }
  ],
  "59": [
    {
      "line": 1,
      "title": "The Preemptive Strike",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Open warmth dissolves intimacy walls cleanly.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Sharp hesitation guards intimacy out of fear."
    },
    {
      "line": 2,
      "title": "Shyness",
      "exaltedPlanet": "URANUS",
      "exaltedNote": "Authentic selectivity waits for genuine magnetism.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Guarded suspicion seals off intimate openness."
    },
    {
      "line": 3,
      "title": "Openness",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Balanced boundaries build honest enduring intimacy.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Reckless pursuit sparks unstable entanglements."
    },
    {
      "line": 4,
      "title": "Brotherhood / Sisterhood",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Warm trust establishes natural friendly rapport first.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Cool analysis turns warmth into strategy."
    },
    {
      "line": 5,
      "title": "The Femme Fatale / Casanova",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Radiant magnetic aura inspires deep devotion.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Calculating allure exploits romantic longing."
    },
    {
      "line": 6,
      "title": "The One Night Stand",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Graceful discernment matches fleeting vs lifelong ties.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Detached restlessness fears deep bonding."
    }
  ],
  "60": [
    {
      "line": 1,
      "title": "Acceptance",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Harmonious patience works cheerfully inside real constraints.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Restless mental resistance frets at limits."
    },
    {
      "line": 2,
      "title": "Decisiveness",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Disciplined steadiness holds form until pulse mutates.",
      "detrimentPlanet": "EARTH",
      "detrimentNote": "Heavy resignation freezes vitality permanently."
    },
    {
      "line": 3,
      "title": "Conservatism",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Grounded pragmatism honors proven structural bounds.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Skeptical rigidity dismisses emerging possibilities."
    },
    {
      "line": 4,
      "title": "Resourcefulness",
      "exaltedPlanet": "MERCURY",
      "exaltedNote": "Clever ingenuity maximizes tight real limitations.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Wishful comfort complains about scarce means."
    },
    {
      "line": 5,
      "title": "Leadership",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Compassionate vision senses mutation beyond limits.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Over-confident promises deny material constraints."
    },
    {
      "line": 6,
      "title": "Rigidity",
      "exaltedPlanet": "URANUS",
      "exaltedNote": "Original insight cracks brittle old molds when ready.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Obstinate dogma fights necessary adaptation."
    }
  ],
  "61": [
    {
      "line": 1,
      "title": "Occult Knowledge",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Contemplative depth waits quietly for mystery's reveal.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Superficial fascination chases mystical trends."
    },
    {
      "line": 2,
      "title": "Natural Brilliance",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Receptive quietness inspires sudden lucid wonder.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Mental forcing clouds spontaneous clarity."
    },
    {
      "line": 3,
      "title": "Interdependence",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Humility shares inner inquiry without claiming monopoly.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Aggressive skepticism mocks genuine mystery."
    },
    {
      "line": 4,
      "title": "Research",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Patient investigation honors elusive limits of proof.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Dogmatic answers claim solved mystery prematurely."
    },
    {
      "line": 5,
      "title": "Influence",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Measured gravity shares profound truths sustainably.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Evangelical certainty pressures unready listeners."
    },
    {
      "line": 6,
      "title": "Appeal",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Transformative presence awakens reverence silently.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Combative debate profanes sacred quiet."
    }
  ],
  "62": [
    {
      "line": 1,
      "title": "Routine",
      "exaltedPlanet": "NEPTUNE",
      "exaltedNote": "Patient precision organizes subtle details gracefully.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Rushed impatience scrambles essential facts."
    },
    {
      "line": 2,
      "title": "Restraint",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Disciplined economy speaks only verified details.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Over-clever wordplay stretches exact truth."
    },
    {
      "line": 3,
      "title": "Discovery",
      "exaltedPlanet": "URANUS",
      "exaltedNote": "Original synthesis reveals unexpected factual links.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Complacent habit overlooks crucial exceptions."
    },
    {
      "line": 4,
      "title": "Asceticism",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Clean devotion distills vast data into pure clarity.",
      "detrimentPlanet": "PLUTO",
      "detrimentNote": "Obsessive nitpicking buries living insight."
    },
    {
      "line": 5,
      "title": "Metamorphosis",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Responsive clarity expresses proven facts creatively.",
      "detrimentPlanet": "NEPTUNE",
      "detrimentNote": "Foggy language muddles meticulous evidence."
    },
    {
      "line": 6,
      "title": "Self-Discipline",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Masterful precision guarantees reliable articulation.",
      "detrimentPlanet": "MERCURY",
      "detrimentNote": "Nervous over-editing stalls timely delivery."
    }
  ],
  "63": [
    {
      "line": 1,
      "title": "Composure",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Lucid curiosity examines doubt calmly without fear.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Anxious urgency demands instant false answers."
    },
    {
      "line": 2,
      "title": "Structuring",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Broad synthesis organizes skeptical inquiry fairly.",
      "detrimentPlanet": "SATURN",
      "detrimentNote": "Cynical stiffness suspects every working model."
    },
    {
      "line": 3,
      "title": "Continuance",
      "exaltedPlanet": "JUPITER",
      "exaltedNote": "Constructive doubt builds durable proofs through time.",
      "detrimentPlanet": "SATURN",
      "detrimentNote": "Gloomy suspicion stalls endless testing."
    },
    {
      "line": 4,
      "title": "Memory",
      "exaltedPlanet": "MERCURY",
      "exaltedNote": "Crisp recall tracks lingering flaws in hypotheses.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Careless optimism forgets past disproofs."
    },
    {
      "line": 5,
      "title": "Affirmation",
      "exaltedPlanet": "SUN",
      "exaltedNote": "Radiant rigor validates workable patterns cleanly.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Combative arguing doubts for sport alone."
    },
    {
      "line": 6,
      "title": "Nostalgia",
      "exaltedPlanet": "PLUTO",
      "exaltedNote": "Deep scrutiny releases romantic attachment to old proofs.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Sentimental certainty ignores fresh anomalies."
    }
  ],
  "64": [
    {
      "line": 1,
      "title": "Conditions",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Gracious composure honors lingering mental transition.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Impatient strain forces premature narrative closure."
    },
    {
      "line": 2,
      "title": "Qualification",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Aesthetic sensitivity sorts vivid memory fragments.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Moody overwhelm drowns in unfinished images."
    },
    {
      "line": 3,
      "title": "Overextension",
      "exaltedPlanet": "SATURN",
      "exaltedNote": "Sober pacing limits cognitive overload before clarity.",
      "detrimentPlanet": "MOON",
      "detrimentNote": "Frantic chasing exhausts mental peace."
    },
    {
      "line": 4,
      "title": "Conviction",
      "exaltedPlanet": "MOON",
      "exaltedNote": "Intuitive steadiness trusts answers will clarify.",
      "detrimentPlanet": "MARS",
      "detrimentNote": "Dogmatic certainty invents false neatness."
    },
    {
      "line": 5,
      "title": "Promise",
      "exaltedPlanet": "VENUS",
      "exaltedNote": "Harmonious patience distills life experience into wisdom.",
      "detrimentPlanet": "JUPITER",
      "detrimentNote": "Over-promising clarity confuses seekers."
    },
    {
      "line": 6,
      "title": "Victory",
      "exaltedPlanet": "MERCURY",
      "exaltedNote": "Lucid detachment recognizes completed understanding.",
      "detrimentPlanet": "VENUS",
      "detrimentNote": "Complacent comfort stops questioning prematurely."
    }
  ]
} as Record<number, RawLineEntry[]>;
