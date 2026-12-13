// Makes each cousin's elf picture. The colors come from "elves" in
// data/participants.json. To use real artwork for a cousin, give them an image there:
//   "Jack": { "image": "assets/images/elves/jack.webp" }

const RED = '#C8102E';
const GREEN = '#1F6B3A';

export const hatColor = (index) => (index % 2 ? RED : GREEN);

function drawElf({ hair, skin }, index) {
  const hat = hatColor(index);
  const tunic = hatColor(index + 1);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 150" width="480" height="600">
<ellipse cx="60" cy="146" rx="40" ry="4" opacity=".12"/>
<path d="M18 150Q18 112 60 110 102 112 102 150Z" fill="${tunic}"/>
<path d="M30 112 40 124 50 112 60 124 70 112 80 124 90 112Q60 104 30 112Z" fill="${hat}"/>
<circle cx="60" cy="128" r="4" fill="#E8B33A"/>
<path d="M33 78 8 60 32 92ZM87 78 112 60 88 92Z" fill="${skin}"/>
<circle cx="60" cy="82" r="30" fill="${skin}"/>
<path d="M31 78Q34 56 60 54 86 56 89 78 80 66 60 68 40 66 31 78Z" fill="${hair}"/>
<g fill="#2A1A12"><circle cx="49" cy="84" r="4"/><circle cx="71" cy="84" r="4"/></g>
<g fill="#fff"><circle cx="50.5" cy="82.5" r="1.3"/><circle cx="72.5" cy="82.5" r="1.3"/></g>
<g fill="#F29A9A" opacity=".7"><circle cx="42" cy="95" r="5"/><circle cx="78" cy="95" r="5"/></g>
<path d="M50 97Q60 106 70 97" stroke="#2A1A12" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M28 62Q52 2 106 18L94 62Z" fill="${hat}"/>
<g fill="#FFFDF7" stroke="#E9D7B4" stroke-width="1.5"><rect x="24" y="56" width="74" height="14" rx="7"/><circle cx="106" cy="18" r="9"/></g>
</svg>`;
}

// Returns a Map of cousin name -> picture address.
export function makeElves({ participants, elves }) {
  return new Map(participants.map((name, index) => {
    const look = elves[name] ?? { hair: '#7A4A2A', skin: '#F6CFAE' };
    return [name, look.image ?? `data:image/svg+xml,${encodeURIComponent(drawElf(look, index))}`];
  }));
}
