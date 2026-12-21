// Adapted from ../gameui/story.js for asynchronous book portraits.
const script = {
  callum: [
    'Your hand is shaking. What are you hiding?',
    'You could have asked for my help.',
    'This is what I wore the night the palace fell.',
    'You stitched this sleeve yourself. Remember?',
    'Show me what happened.'
  ],
  owen: [
    'You still think I don’t trust you?',
    'Good. Now tell me what you see.',
    'There’s a trail just beyond the bend.',
    'Hand me the flashlight. I’ll go first.',
    'Go back to the car.'
  ],
  soren: [
    'You disagree. I can see it in your eyes.',
    'So you want the key after all?',
    'Listen. Do you hear someone knocking?',
    'Strange. I thought we were alone.',
    'Read the contract again.'
  ],
  lyra: [
    'My lord, please hear me out.',
    'Please, you’re holding my wrist too tightly.',
    'One… two… Oh. Thank you.',
    'Now, may I see that wound?',
    'Tell me why you came.'
  ]
};

export function startStory({key, state, lines, storyLines, play, stop, show, run}) {
  const el = id => document.getElementById(id);
  const [open, bridge, change, end, reply] = script[key];
  const beats = storyLines && storyLines.length === 6 ? storyLines : [open, lines[0], bridge, lines[1], change, end];
  const expressions = ['neutral_calm','wary_side_eye','warm_smile','startled','nervous_tension','soft_smile'];
  const initial = state.outfit;
  let index = -1, auto = false;
  function autoplay(on) {
    auto = on;
    el('auto').setAttribute('aria-pressed', String(on));
  }
  function render(i) { return run(async () => {
    stop();
    el('b-talk').classList.remove('on');
    index = i;
    const last = i === beats.length - 1;
    el('choice').hidden = !last;
    if (last) autoplay(false);
    if (i === 0 && state.outfit !== initial) await state.setOutfit(initial);
    if (i === 4 && state.secondLook && state.outfit !== state.secondLook) await state.setOutfit(state.secondLook);
    if (i < 3) await state.setPose(i === 1 ? state.gesture : 'stand');
    if (i === 3) state.nod();
    state.setExpr(expressions[i]);
    const line = beats[i];
    if (typeof line === 'string') {
      show({text:line});
      state.silentLeft = line.length / 15 + .45;
    } else play(line);
    state.readLeft = .85;
  });
  }
  el('choice').textContent = reply;
  el('choice').onclick = el('restart').onclick = () => render(0);
  el('next').onclick = () => render((index + 1) % beats.length);
  el('next').disabled = false;
  el('auto').onclick = () => {
    if (index < 0 || index === beats.length - 1) render(0);
    autoplay(!auto);
  };
  el('volume').onclick = () => {
    state.muted = !state.muted;
    if (state.voice && !state.voice.silent) state.voice.audio.muted = state.muted;
    el('volume').setAttribute('aria-pressed', String(state.muted));
  };
  el('panel').onclick = () => autoplay(false);
  autoplay(false);
  render(0);
  el('screen').classList.add('ready');
  return dt => {
    if (state.silentLeft > 0) {
      state.silentLeft -= dt;

    } else if (auto && !state.voice && (state.readLeft -= dt) <= 0) el('next').click();
  };
}
