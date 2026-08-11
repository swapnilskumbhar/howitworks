# Narration, score and mix — what the `journeys` build learned

Ported from the sibling repo (`E:\projects\journeys`, 2026-08-08 → 2026-08-11)
after one ten-minute narrated film went through six rounds of viewer feedback.
Every lesson below was **measured**, and most of them describe a defect that
passed every automated check in that repo before a person noticed it.

**This is not generic advice.** `howitworks` has most of these defects right
now, in the files named below. The pointers are the point.

---

## 0. The one-paragraph version

A film can pass every numeric gate and still be bad, because the gates measure
frames and levels while a viewer judges **shape, rhythm and space**. The three
biggest wins, in order:

1. The score must not stop, dip, or resolve early — check its level profile
   across the whole runtime, not just its integrated loudness.
2. The duck must make room, not mute. Measure the **swing**, not the average.
3. There must be an **ambience bed**. Without one, everything sits on digital
   silence and reads as assembled rather than filmed.

---

## 1. Defects `howitworks` has today

| Where | What | Why it matters |
| --- | --- | --- |
| `scripts/make-narration.mjs:79` | `style: 0.0` | Flat by construction. This is *the* cause of a narrator that reads as strict or impatient, and no gain change touches it. |
| `scripts/make-narration.mjs:79` | `stability: 0.5` | Suppresses exactly the variation that makes a read sound human. Lower is warmer. |
| `scripts/make-narration.mjs:79` | `use_speaker_boost: true` | Sharpens the voice; can add a synthetic edge. Worth A/B-ing off. |
| `scripts/make-narration.mjs:70` | default voice Adam `pNInz6obpgDQGcFmaJgB` | Tagged `social_media`, not `narrative_story`. See §7. |
| `scripts/render-film.mjs:711` | `sidechaincompress=…ratio=8:attack=20:release=600` | Ratio 8 with a 600 ms release is muting, not ducking, and it pumps. See §3. |
| `scripts/render-film.mjs:710` | `volume=${film.musicGain ?? 0.18}` | A **fixed multiplier** on a source whose level was never measured. See §2. |
| `scripts/render-film.mjs:713` | single-pass `loudnorm=I=-14:TP=-1.5` | Its true-peak ceiling is advisory. See §6. |
| everywhere | no ambience stem | See §4. |

---

## 2. Levels are measured, never guessed

A generated score arrives **mastered** — one came back at −13 dB mean with
−1.3 dB peaks, i.e. commercial release level. A fixed multiplier on that is a
guess about a number you could have read.

Measure both tracks with a real loudness pass and **compute** the gain needed to
hit a target. Express the music target as *separation from where the voice
actually landed*, not as an absolute, because the voice moves depending on what
the TTS returned that day.

Also: a generated score has its own internal arc. One measured −18.8 dB for its
first thirty seconds and −14 dB after, so the bed audibly swelled a minute in
and never came back. Flatten it with a slow compressor (`attack=200`,
`release=1200`) *before* ducking, so it acts as a leveller across minutes rather
than a pump across bars.

**Drive, then measure, then trim.** The chain `volume(to reach target) →
compress` is wrong: the gain is correct only up to the compressor, which then
removes an unknown amount depending on how hard it was hit. Drive the compressor
at a FIXED level, measure what comes out, trim *that* to target. A quiet TTS
render is otherwise driven harder, loses more to gain reduction, and lands under
target — which then makes the final normaliser abandon linear mode.

---

## 3. Ducking: the swing is what the ear judges, not the average

Three separate failures here, all measured on real films.

**Too deep is muting.** `ratio=12 / level_sc=4` measured a **19.2 dB** duck. On
a film that narrates over 97% of its runtime, the ducked level *is* the level
for the whole film — so a viewer reported "there is no music", correctly, while
the gate said the mix was fine because it only bounded the duck from **below**.
Budget the separation against **how much of the film is speech**. A film with
real silence can afford a deep duck; a wall-to-wall narration cannot.

**Too fast is pumping.** `ratio=3 / release=700` measured a respectable 10.6 dB
average and *sounded abrupt*, because a 700 ms release recovers fully inside a
~0.9 s gap: the bed climbed **12.6 dB** during every pause and was slammed back
by a 25 ms attack on the next word. Thirty-six times. The average was fine; the
swing was the complaint.

**Measured across candidates** (same narration, same score):

| setting | avg duck | gap-tail swing |
| --- | --- | --- |
| `ratio=3 attack=25 release=700` | 10.6 dB | **12.6 dB** — abrupt |
| `ratio=2.5 attack=180 release=2200` | 3.9 dB | 4.1 dB |
| `ratio=2 attack=250 release=4000` | 7.0 dB | ~2 dB — shipped |
| `ratio=1.8 attack=300 release=5000` | 5.3 dB | 1.5 dB |

The slow **attack** matters as much as the release: it lets the bed glide under
a returning voice instead of snapping under it.

**Bound it from both sides.** A duck floor with no ceiling rewards the failure
it exists to prevent. Ship `2 dB ≤ duck ≤ 10 dB`, plus an absolute floor on the
ducked bed so "quiet everywhere" cannot pass a ratio check.

**And check what interval you measured over.** A duck check built from each
shot's `[contentStart, end]` is measuring nothing: a shot's `end` *is* the next
shot's start, so the windows tile the film and the only gaps left are the
wordless holds. It read 9.9 dB on a mix whose real inter-line swing was 1.5 dB.
Derive speech windows from the actual per-line timings.

---

## 4. There must be an ambience bed

Narration + score + a few spot effects across ten minutes = every element
sitting on digital silence. That is what "assembled rather than filmed" sounds
like, and it is worst inside authored pauses: **a pause with nothing under it is
a hole, not a breath**, so the very thing added to make a film calmer makes it
emptier.

Ambience is **not** sound effects. Effects place EVENTS at moments; ambience
places BEDS across ranges. If a listener can notice one starting, it is wrong.

- Broad, quiet, continuous, no transients.
- Crossfade between beds over several seconds; the world changes, nothing
  arrives.
- **Do not duck it.** The world does not get quieter when someone speaks, and
  ducking atmosphere makes the mix audibly breathe in and out around the
  narrator.
- Sit it ~20 dB below the music bed and carve it harder in the speech band than
  the music, because it is present during literally every word.

The sound-effects API caps a single generation at 22 s. Do **not** `aloop` — a
hard loop point is the one artefact always heard under a quiet bed. Grow the
clip by crossfading it against itself; every join is equal-power and there is no
seam.

---

## 5. A generated score is a PIECE, and a piece has an arc

This is the single most valuable finding here.

Ask a music model for 600 seconds and it composes something that **ends**.
Measured: body at −15 dB, and the last sixty seconds falling to −32 and −50 dB
as the generation resolved and faded — so the film's closing synthesis, the most
important minute in it, played **unscored**. Then a butt-joined fragment
appeared at 600.0 s because the API caps one call there.

The intro is the same trap and costs more. Trimming only the fade-*out* leaves a
**50–90 second** opening crescendo on every cue, so every act boundary dips
10–19 dB — music going missing exactly where continuity matters.

**Levelling does not rescue it.** `dynaudnorm` with a 50 s window recovered
4 dB, because a sparse passage is not a quiet one and no compressor can add
instruments.

**What works:** generate one cue per act, longer than the act; find each cue's
**flat region** by profiling its level; grow that region to length by
crossfading it against itself; crossfade the acts together; and keep material
from outside the flat region only where it is wanted — the last cue's
resolution, which is what makes the film land. Measured result: body spread
25 dB → 4.4 dB, ending intact.

**Always profile generated audio across its whole length.** A single integrated
measurement says nothing about *where* the material actually is.

---

## 6. Two-pass loudnorm, and two dead ends

- **Single-pass `loudnorm`** hits the integrated target but its true-peak
  ceiling is *advisory* — asked for −1.5, delivered −0.3.
- **`loudnorm` then `alimiter`** enforces the ceiling and then fights the
  normaliser that just ran: the limiter pulled 3.7 dB back off and the mix
  landed at −17.7 LUFS. Two further traps live in that attempt: `alimiter`
  limits SAMPLE peaks while gates measure TRUE peak (~1.2 dB of inter-sample
  overshoot), and `level=disabled` is required or it re-normalises and undoes
  the loudness match.

Use **two-pass**: pass one measures, pass two applies a single LINEAR gain with
the measured values supplied. Hits the target exactly, respects true peak, and
applies no dynamics to the finished mix. Put any true-peak ceiling **before** the
normaliser, never after. Guard the handoff — loudnorm reports `-inf` for silence,
and feeding that into pass two produces no audio, which a dry run hits every
time.

**`loudnorm`'s LRA is a ceiling, not a target it can reach up to.** One
programme measured LRA 3.1 LU while asking for 11. Contrast squashed out by a
4:1 voice compressor with a 5 ms attack cannot be restored downstream. Use
~2.5:1 with a 20 ms attack and a 260 ms release to leave sentence contour, which
is most of what makes a read sound calm rather than relentless.

---

## 7. The narrator

**Pick by listening, not by tag.** `GET /v1/voices` (needs the `voices_read`
scope) returns a `use_case` label — `narrative_story` and
`informative_educational` are the documentary registers, `social_media` voices
are brighter and read as a harder sell. But the tag only narrows the field: a
voice that read as "strict and harsh" was tagged `narrative_story` too. Compare
properly — same passage, same bed, same mix chain, one variable.

**House narrator: Adam Stone — `auq43ws1oslv0tO4BDa7`** (British, smooth,
relaxed, deep, `narrative_story`). Chosen from ten candidates. Approved
alternates: Lily `pFZP5JQG7iQjIQuC4Bku`, Matilda `XrExE9yKIg1WjnnlVkGX`,
Sarah `EXAVITQu4vr4xnSDxMaL`.

**A harsh narrator is a performance problem, not a level one.** A mix measuring
−14.04 LUFS / −1.46 dBTP / 11.8 dB duck — clean by every number — still read as
impatient. Cause: `style: 0.0` (flat by construction) and `stability: 0.5`
(suppresses human variation). Start from `stability 0.4 / style 0.35`.

**`eleven_v3` is worth the switch, with one hard constraint.** It reads
noticeably more naturally and more deliberately: the same script at the *same*
speed setting came back **12.5% longer**. But it caps a request at **5,000
characters** and answers `400 text_too_long` pointing at Studio. It does return
character alignment (sent length === returned length) and does honour `<break>`
tags — both verified, and both load-bearing if your timeline clocks off
timestamps.

---

## 8. Pacing is pauses, not speed

**A percentage change in level or speed is usually below the threshold of
audibility.** "10% louder" is +0.83 dB; "5%" is +0.42 dB. The smallest step that
reads as a change is **1 dB**. A request phrased in percent almost always means
"one step", not the arithmetic.

**A rushed-sounding narrator almost never needs slowing down.** One film joined
every line with a single space while the pause-normaliser independently stripped
em-dashes and ellipses to commas — between them the pipeline removed every
source of silence it had, and 37 shots came back as one unbroken paragraph. A
viewer heard that as rushed. The speaking rate was never the problem: there was
nowhere to breathe. 1% slower is inaudible; 10% would not have fixed it either.

**Author pauses per shot, not as a constant.** A flat 1.0 s makes the breath
after a major turn identical to the breath between two consecutive facts —
the same defect as uniform sentence lengths, one layer down. Ship roughly:
0.5 s inside a running passage, ~1.5 s on a hinge, ~3.0 s at an act boundary.

**`<break>` tags are the only lever that inserts real silence** — and the
property that makes them safe is the one that makes them dangerous. They come
back in the alignment as **literal characters**, which is why character spans
stay valid, and which is also why a naive word-builder turns each one into three
caption tokens. One film came within a render of burning
`<break time="1.0s" />` across the picture 36 times. Strip both `<…>` and
eleven_v3's `[…]` audio tags when building captions, and verify **characters
sent === characters returned** before trusting any new markup.

**Neither model generates an audible breath.** `<break>` produced −87 dB
silence and `[breathes]` −70 dB. If pauses feel empty, fill them from the mix
(ambience, room tone), not by coaxing the TTS.

---

## 9. One take if you can; otherwise split where the silence is

One call for a whole script is the right design: per-line synthesis resets
intonation at every boundary and the joins are audible. But when a model caps
request length, **a join inside silence costs nothing**. Cut at the longest
authored pause and generate the gap between takes to the exact authored length
rather than performing it. Ten minutes became two takes with one join, landing
in 1.0 s of silence.

---

## 10. Process lessons that cost real money

- **Cache the expensive call on the BRIEF, not the artefact's length.** The
  score was the most expensive call in the pipeline and the only uncached one,
  so editing a single narration line cost a fresh $4.79 score. Keyed on
  prompt + acts, a fix round went $5.56 → $0.71. **Cache the raw generated cues
  too** — re-deriving a score to a new length from cached raws is free.
- **A dry run must not be able to destroy the deliverable.** Artefacts at one
  path per id meant `--dry-run` — the mode whose selling point is that it costs
  nothing — wrote stub video over the finished film and silence over a $5 score.
  Recoverable only because the chunked score left its parts on disk. Give dry
  runs their own output root. **"Zero paid API calls" is not "zero cost."**
- **Record a ledger line AFTER the call succeeds**, not before. A request
  rejected for length is billed nothing but was logged at $0.79.
- **Padding a short cached score with silence** recreates the unscored-ending
  defect. Pad a rounding error; rebuild anything real.
- **Never pipe a gate or a long run through `tail`** — it reports tail's exit
  code, so a failure reads as a pass, and it discards the record above it.
- **When a probe and the thing it models disagree, suspect the probe.** A
  hand-rolled duck probe omitted the `adelay` that places narration in video
  time, so its speech windows measured the wrong content: it predicted 3.9 dB
  where the production path gave 10.9. Prefer running the real function with a
  parameter over reimplementing it.
- **Verify an API's shape before building on it, and at production scale.**
  `eleven_v3`'s 5,000-character limit was invisible when probed with 19–98
  character strings. Published docs have been wrong three times here: a wrong
  host in an example, `/v1/music/plan` not the documented path, and a response
  shape that did not match.

---

## 11. What no check can see

The gates measure whether a FRAME is worth looking at. Nothing measures whether
a FILM is worth watching. One film passed with 0/22 shots flagged, drew no
high-severity findings from a blind review, and measured a clean mix — and a
viewer reported no introduction, no storytelling, no conclusion, animation that
"loses sync", and a harsh narrator. **Four of the five were correct.**

- **One line per beat is a transcript of the itinerary, not an edit.** Impose an
  editorial shape above the beat list: an opening that states the mission
  (subject, agent, date, purpose, promise) before any mechanism, at least two
  turns NAMED as turns, and a close that says what was **achieved** before it
  says what it means.
- **Name a turn AND give it room — two separate edits.** Told to name its
  hinges, a director will label them and leave them 30+ words long, which is the
  original defect with a label on it. It will also over-apply: one draft named
  five hinges, four with the same word.
- **Uniform word counts are uniform rhythm**, and that is exactly what "chunks
  of data appended and served" describes. Spread deliberately: 8–15 words on a
  turn, 55–70 on the beat carrying the most meaning.
- **Density exhausts a listener; speed does not.** One consequential fact per
  shot. The offending film ran a comfortable 121 wpm.
- **"The animation loses sync" was not a sync fault.** Transit defaulted to ~2 s
  on every shot, so the picture arrived 8% into a 25 s shot and drifted through
  the rest. Set transit to 40–50% of the shot's duration — **but match it to
  whether the next picture is a continuation or a cut**: at 45%, half of every
  line plays over where the camera came *from*, which is wrong on a hard subject
  change.
- **The chrome is copy.** One closing frame's on-screen readout said 4.56
  light-years under a line saying 4.0134.
- **A lesson recorded only as prose gets ignored.** Three lessons here were
  unobeyable because the value lived in a schema `description`, a hardcoded
  constant, or a missing cache. When a lesson lands, grep for where the OLD
  behaviour is actually specified and change *that*.

---

## 12. Secrets

`.env` is gitignored in both repos and has never been committed — verified with
`git log --all -- .env`. Keep it that way: `.env`, `.env.*` and any `.bak`
copies stay ignored, and `renders/`, `review-shots/` stay out of the tree
because generated audio and frames end up there.

Two API-key scopes are worth granting, because without them you are guessing:
`voices_read` (enumerate voices and their `use_case` tags) and `models_read`
(enumerate models and their limits). A third, `user_read`, turns credit
accounting from arithmetic into ground truth.
