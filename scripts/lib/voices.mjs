// The narrators available to this channel, and the settings that make them
// sound like people.
//
// WHY THIS FILE EXISTS. The voice was a bare id inlined in two scripts, with
// `pNInz6obpgDQGcFmaJgB` ("Adam") as the fallback — so choosing a different
// narrator meant retyping a 20-character id, and nothing recorded WHY any of
// them was chosen. The sibling `journeys` repo picked its narrator by listening
// to ten candidates read one passage over one bed through one mix chain, and
// the result is worth carrying rather than re-deriving. See
// `docs/FILM-AUDIO-LEARNINGS.md` §7.
//
// PICK BY LISTENING, NOT BY TAG. `GET /v1/voices` returns a `use_case` label —
// `narrative_story` and `informative_educational` are the documentary
// registers, `social_media` voices are brighter and read as a harder sell. The
// tag narrows the field and does not decide it: the voice that a viewer called
// "strict and harsh" was tagged `narrative_story` too.

/** @type {Record<string, {id: string, note: string}>} */
export const VOICES = {
  // The house narrator, ported from `journeys`. Chosen from ten candidates.
  'adam-stone': { id: 'auq43ws1oslv0tO4BDa7', note: 'British · smooth, relaxed, deep · narrative_story' },
  // Approved alternates from the same comparison.
  lily: { id: 'pFZP5JQG7iQjIQuC4Bku', note: 'British female · velvety · informative_educational' },
  matilda: { id: 'XrExE9yKIg1WjnnlVkGX', note: 'American female · knowledgable, professional' },
  sarah: { id: 'EXAVITQu4vr4xnSDxMaL', note: 'American female · mature, reassuring' },
  // The historical default. Kept so existing runs are reproducible, NOT
  // recommended for narration: it is tagged `social_media` and reads brighter
  // and harder-selling than a documentary wants.
  adam: { id: 'pNInz6obpgDQGcFmaJgB', note: 'American · dominant, firm · social_media (legacy default)' },
};

/**
 * Resolve a voice from a name, a raw id, or the environment.
 *
 * Precedence is unchanged from before: an explicit argument wins, then a film
 * manifest's own voice, then `VOICE_ID` in `.env`, then the house narrator.
 * The only new behaviour is that a friendly NAME may be used anywhere an id
 * was accepted, so `--voice=adam-stone` works.
 */
export function resolveVoice(...candidates) {
  for (const c of candidates) {
    if (!c) continue;
    const key = String(c).trim();
    if (VOICES[key]) return VOICES[key].id;
    // A raw ElevenLabs id: 20 URL-safe characters, no spaces.
    if (/^[A-Za-z0-9]{16,32}$/.test(key)) return key;
  }
  return VOICES['adam-stone'].id;
}

/**
 * Default `voice_settings`.
 *
 * `style: 0` is FLAT BY CONSTRUCTION and was the actual cause of a narrator a
 * viewer described as strict and impatient, on a mix that measured clean by
 * every number available (-14.04 LUFS, -1.46 dBTP, 11.8 dB duck). No gain
 * change touches that. `stability: 0.5` is the other half — it suppresses
 * exactly the variation that makes a read sound like a person, so a warmer
 * result wants it LOWER, not higher.
 *
 * `use_speaker_boost` is left ON here only because every existing film was
 * made with it; it sharpens the voice and is the first thing to A/B off if a
 * read sounds synthetic.
 */
export const VOICE_DEFAULTS = {
  stability: 0.4,
  similarity_boost: 0.75,
  style: 0.35,
  use_speaker_boost: true,
};

/**
 * Per-request character ceilings, by model.
 *
 * `eleven_v3` reads noticeably more naturally and more deliberately — the same
 * script at the SAME speed setting came back 12.5% longer — but it answers
 * `400 text_too_long` past 5,000 characters and points at Studio. It DOES
 * return character alignment (sent length === returned length) and DOES honour
 * `<break>` tags, both verified, and both load-bearing wherever a timeline
 * clocks off timestamps.
 *
 * A script over the limit must be split. Split at the LONGEST authored pause,
 * not at the character the budget runs out: a join inside silence costs
 * nothing, a join between two words costs the continuity that made it one take.
 */
export const MODEL_CHAR_LIMIT = {
  eleven_v3: 4800,
};
