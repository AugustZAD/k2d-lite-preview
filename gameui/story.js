// Two recorded lines per actor. Leave the opening silent until a user gesture.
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

export function startStory({key, state, lines, storyLines, play, stop, show, query}) {
  const el = id => document.getElementById(id);
  const [open, bridge, change, end, reply] = script[key];
  const beats = storyLines && storyLines.length === 6 ? storyLines : [open, lines[0], bridge, lines[1], change, end];
  const expressions = ['通常', 'ジト目', 'にこ', 'びっくり', '困り', 'にこ'];
  const secondLook = {callum:'battle', owen:'rain'}[key];
  const initial = {pose:state.pose, outfit:state.outfit, expr:state.explicitExpr};
  let index = -1, auto = false;
  function autoplay(on) {
    auto = on;
    el('auto').setAttribute('aria-pressed', String(on));
  }
  function render(i) {
    stop();
    state.talk = false;
    el('b-talk').classList.remove('on');
    index = i;
    const last = i === beats.length - 1;
    el('choice').hidden = !last;
    if (last) autoplay(false);
    if (i === 0) {
      if (state.outfit !== initial.outfit) state.setOutfit(initial.outfit);
      state.setPose(initial.pose, true);
    } else if (i === 4 && secondLook) {
      state.setOutfit(secondLook);
    } else if (i === 1 || i === 2) {
      const pose = key === 'callum' ? 'folded' : 'trench_head_tilted';
      if (state.posesOf(state.outfit).includes(pose)) state.setPose(i === 1 ? pose : 'stand');
    }
    // Only the second voiced line gets an intentional nod, including on autoplay.
    if (i === 3) state.nodT = performance.now();
    state.setExpr(i ? expressions[i] : initial.expr);
    const line = beats[i];
    if (typeof line === 'string') {
      show({text:line});
      state.silentLeft = line.length / 15 + .45;
    } else play(line);
    state.readLeft = .85;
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
    if (state.voice) state.voice.audio.muted = state.muted;
    el('volume').setAttribute('aria-pressed', String(state.muted));
  };
  el('panel').addEventListener('click', () => autoplay(false));
  if (query.get('demo') !== '0' && !query.has('mouth') && !query.has('vis')) render(0);
  el('screen').classList.add('ready');
  return dt => {
    if (state.silentLeft > 0) {
      state.silentLeft -= dt;
      state.silentT += dt;
    } else if (auto && !state.voice && (state.readLeft -= dt) <= 0) el('next').click();
  };
}
