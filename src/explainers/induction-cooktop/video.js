// Editorial layer for video export (scripts/export-video.mjs).
//
// SCRIPTING: written as ONE flowing voiceover, not a stack of standalone
// sentences. make-narration.mjs synthesizes the whole thing in a single
// ElevenLabs take (with-timestamps) and the exporter paces the picture to the
// audio, so the per-shot `narration` strings below are only the cut points —
// each is written to hand off into the next.
//
// CAPTIONS are the verbatim voice rail (short-words.json), so every spoken word
// is also the on-screen word. There is no per-shot `caption` one-liner (that's
// the legacy fallback for when no words.json exists) and no title card, so the
// hook has to live in shot 1's first spoken sentence, which it does.
//
// The loop: "the pan is cooking itself" is planted in shot 2 and closed
// word-for-word in the button (shot 9), which also sets up the hook on replay.
// No em/en dashes in any narration line — ElevenLabs renders them as dead air
// the speed knob can't compress.
//
// LENGTH: short ~85s at ~2.3 words/sec (190 words). Portrait shots carry a
// per-shot `dolly` pull-back so the wide slab doesn't crop, and `labels` so
// only the callout being talked about is on screen.
export default {
  // Legacy-only (burns as a card only if words.json is missing). Kept in sync
  // with shot 1's opening line.
  hook: 'This cooktop\nnever gets hot.',

  // 9:16 — one take, 9 shots on the retention spine: hook → stakes+loop →
  // question → BUT/THEREFORE mechanism → isolated stat → so-what → button.
  short: {
    shots: [
      {
        // Zone 1 — hook: boldest true claim, word one, over the sealed product
        step: 0,
        dolly: 1.65,
        labels: [],
        narration:
          'This cooktop never gets hot. Boil water on it, slide the pan aside, and the glass underneath is barely warm.',
      },
      {
        // Zone 2+3 — stakes, the planted loop, then the spoken question
        step: 0,
        dolly: 1.65,
        labels: [],
        narration:
          "So whatever's cooking your dinner, it isn't the cooktop. The pan is cooking itself. What's under that glass?",
      },
      {
        // Zone 4a — the reveal, and how little there is to it
        step: 1,
        dolly: 1.5,
        labels: ['Litz-wire coil — 22 turns'],
        narration:
          "One flat coil of wire, wound like a clock spring. That's the entire heater, and nothing in it glows or burns.",
      },
      {
        // Zone 4b — THEREFORE: mains is too slow, so the board speeds it up
        step: 2,
        dolly: 1.8,
        labels: ['IGBT half-bridge'],
        narration:
          'Wall current alternates fifty times a second, which is far too slow, so this board chops it up to about twenty-five thousand.',
      },
      {
        // Zone 4c — BUT connective: the worktop simply does not participate
        step: 3,
        dolly: 1.75,
        labels: ['Glass is invisible to magnetism'],
        narration:
          "Current going round a coil always drags a magnetic field with it. But glass ceramic isn't magnetic, so that field passes straight through the worktop as if it weren't there.",
      },
      {
        // Zone 4d — where the heat is actually made
        step: 4,
        dolly: 1.7,
        labels: ['Eddy currents'],
        narration:
          'It lands in the steel base of your pan, where a changing field drives loops of current. The steel resists them, and that resistance is heat.',
      },
      {
        // Zone 5 — the stat, isolated on its own beat with a re-hook
        step: 4,
        dolly: 1.7,
        labels: ['Heat in the outer 0.1 mm'],
        narration:
          "Here's the part that gets me. Almost all of that happens in the outer tenth of a millimetre of the base, a skin thinner than a sheet of paper.",
      },
      {
        // Zone 6 — so-what: the two rules every induction owner runs into
        step: 5,
        dolly: 1.6,
        labels: ['No pan — no load'],
        narration:
          'Which is why aluminium pans do nothing, and why lifting the pan shuts the zone off in about a second.',
      },
      {
        // Zone 7 — button: closes the loop, 8 words, sets up the hook on replay
        step: 6,
        dolly: 1.5,
        labels: [],
        narration: 'The pan cooks itself. The glass just watches.',
      },
    ],
  },

  // 16:9 — ~2min15s. Same 8-beat arc developed with room to breathe, one shot
  // per mechanism step. Same loop ("the pan is cooking itself" -> "the pan
  // cooks itself") planted in beat 2 and closed in the button.
  long: {
    shots: [
      {
        // 1 — pattern interrupt
        step: 0,
        narration:
          "This cooktop never gets hot. Boil water on it, then slide the pan aside mid-boil, and the glass underneath is barely warm.",
      },
      {
        // 2 + 3 — curiosity hook, planted loop, spoken question
        step: 0,
        narration:
          "So if the cooktop isn't heating anything, what is? The pan is cooking itself. Take it off, and there's no coil, no glowing ring, nothing that looks like it should ever get hot.",
      },
      {
        // 4 — reveal: the coil, jargon defined on first use
        step: 1,
        narration:
          "Strip the glass away, and here's the entire heater: one flat coil of wire, wound like a clock spring, twenty-two turns of litz wire, hundreds of hair-thin strands twisted together so the wire itself doesn't cook. Ferrite bars underneath aim its field straight up.",
      },
      {
        // 5a — BUT/THEREFORE: mains too slow, so the board speeds it up
        step: 2,
        narration:
          "But the wall only gives it fifty hertz, and that's far too slow. So this board takes over. A rectifier turns it to steady DC, then a pair of switches called IGBTs chop it back into current oscillating about twenty-five thousand times a second, deliberately above what you can hear.",
      },
      {
        // 5b — the field, and why the worktop doesn't participate
        step: 3,
        narration:
          "Current through a coil always drags a magnetic field with it, and this one flips twenty-five thousand times a second. Glass-ceramic doesn't care. It isn't magnetic, so the field passes straight through the worktop and lands in the steel disc under the pan.",
      },
      {
        // 6a — where the heat is actually made
        step: 4,
        narration:
          "That changing field drives loops of current directly inside the steel, and the metal's own resistance to them is the heat.",
      },
      {
        // 6b — mind-blowing moment, the stat isolated on its own beat
        step: 4,
        narration:
          "Here's the part that gets me. Because iron pulls the field in so tightly, almost all of it happens in the outer tenth of a millimetre of the base, a skin thinner than paper, glowing hot from within.",
      },
      {
        // 7 — real-world connection: why the rules feel so strict
        step: 5,
        narration:
          "Which is why the rules feel strict. Lift the pan, and a sensor watching the current notices within about a second, and the zone shuts off. Aluminium and copper pans fail differently: not magnetic, and too good at conducting to turn that field into much heat.",
      },
      {
        // 8 — payoff + callback button, closes the loop word-for-word
        step: 6,
        narration:
          "Rectify, chop, oscillate, induce. Mains power becomes a twenty-five kilohertz field, the field becomes current in the steel, and the steel becomes the burner. Around eighty-five per cent of it reaches your food, against roughly seventy for a radiant ring and forty for gas. The pan cooks itself. The glass just watches.",
      },
    ],
  },

  // Posting copy, consumed by scripts/make-postkit.mjs. The YouTube title is a
  // different job from the hook: the hook is heard AFTER the click, the title
  // has to earn it — so it leads with the contradiction, not the topic.
  platforms: {
    youtube: {
      title: "This Cooktop Never Gets Hot. Here's What's Actually Cooking",
      description: `Boil water on an induction cooktop, slide the pan aside mid-boil, and the glass underneath is only warm where the pan was sitting. That's the whole story of this machine: it never heats up. It makes the pan heat itself.

Follow the mechanism end to end: a flat litz-wire coil under the glass, a power board that chops fifty-hertz mains up to about twenty-five kilohertz, a magnetic field that passes straight through non-magnetic glass-ceramic as if it weren't there, and eddy currents that turn the outer tenth of a millimetre of a steel pan base red-hot from within. Lift the pan and load sensing cuts the power in about a second — which is also why aluminium and copper pans never heat up at all.

Fully procedural 3D — every part in this animation is built from code, no scanned models.

00:00 This cooktop never gets hot
00:12 The pan is cooking itself
00:24 One flat coil of wire
00:39 Fifty hertz in, twenty-five thousand out
00:56 A field that flips 25,000 times a second
01:11 The pan is the element
01:34 Why it has to be iron
01:52 Run it`,
      tags: [
        'how it works',
        'induction cooktop',
        'how induction cooking works',
        'induction stove',
        'eddy currents',
        'electromagnetic induction',
        'litz wire',
        'IGBT',
        'kitchen appliances',
        'engineering explained',
        '3d animation',
        'science',
        'physics',
      ],
    },
    shorts: {
      title: 'This cooktop never gets hot',
      hashtags: [
        '#howitworks',
        '#induction',
        '#engineering',
        '#science',
        '#physics',
        '#3danimation',
        '#satisfying',
        '#shorts',
      ],
    },
  },
};
