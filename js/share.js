// Draws the gift card and saves or shares it as a 1080 x 1350 picture.

const WIDTH = 540;    // the card is designed at half size, then drawn at double
const HEIGHT = 675;
const TITLE = '"Lilita One", sans-serif';
const BODY = 'Fredoka, sans-serif';
const COLOR = { red: '#C8102E', green: '#1F6B3A', cream: '#FFF6E5', badge: '#FFFDF7', shadow: '#E9D7B4', gold: '#E8B33A', brown: '#3A2418' };

function loadImage(address) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('A gift card picture did not load.'));
    image.src = address;
  });
}

function box(ctx, x, y, width, height, radius, color) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

// Writes centered text, in one or more colors, shrinking it if it is too wide.
// parts is a list of [text, color].
function write(ctx, parts, y, { x = WIDTH / 2, size, weight = 400, font = TITLE, maxWidth = 430 }) {
  const measure = (text) => ctx.measureText(text).width;
  const whole = parts.map(([text]) => text).join('');
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.font = `${weight} ${Math.min(size, (size * maxWidth) / measure(whole))}px ${font}`;
  ctx.textAlign = 'left';
  let left = x - measure(whole) / 2;
  for (const [text, color] of parts) {
    ctx.fillStyle = color;
    ctx.fillText(text, left, y);
    left += measure(text);
  }
}

export async function makeCard({ giver, recipient, giverElf, recipientElf, year, testMode }) {
  const [garland, fromElf, toElf] = await Promise.all([
    loadImage('assets/images/decorations/card-garland.svg'), loadImage(giverElf), loadImage(recipientElf),
    // If the fonts can't load, the card still works with a plain font.
    ...[`34px ${TITLE}`, `700 30px ${BODY}`].map((font) => document.fonts.load(font).catch(() => {})),
  ]);
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH * 2;
  canvas.height = HEIGHT * 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);

  ctx.fillStyle = COLOR.red;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  box(ctx, 14, 14, 512, 647, 30, COLOR.gold);
  box(ctx, 18, 18, 504, 639, 26, COLOR.cream);
  ctx.drawImage(garland, 0, 0, WIDTH, 70);

  write(ctx, [['Merry Christmas, ', COLOR.green], ['Cousins!', COLOR.red]], 110, { size: 38 });
  ctx.fillStyle = COLOR.green;
  ctx.beginPath();
  for (const [x, y] of [[50, 126], [490, 126], [468, 147], [490, 168], [50, 168], [72, 147]]) ctx.lineTo(x, y);
  ctx.fill();
  write(ctx, [[`${giver}'s Christmas Gift Exchange`, '#fff']], 154, { size: 21, weight: 700, font: BODY, maxWidth: 370 });

  for (const [x, elf, name, color] of [[150, fromElf, giver, COLOR.green], [390, toElf, recipient, COLOR.red]]) {
    box(ctx, x - 90, 201, 180, 200, 29, COLOR.shadow);
    box(ctx, x - 90, 195, 180, 200, 29, '#fff');
    box(ctx, x - 85, 200, 170, 190, 24, COLOR.badge);
    const scale = Math.min(144 / elf.naturalWidth, 180 / elf.naturalHeight);
    const [width, height] = [elf.naturalWidth * scale, elf.naturalHeight * scale];
    ctx.drawImage(elf, x - width / 2, 295 - height / 2, width, height);
    write(ctx, [[name, color]], 446, { x, size: 40, maxWidth: 200 });
  }

  ctx.fillStyle = COLOR.gold;
  ctx.beginPath();
  ctx.arc(270, 295, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D('M256 295h26m-10-10 10 10-10 10'));

  write(ctx, [[`${giver}, you're giving a gift`, COLOR.brown]], 516, { size: 34, weight: 700, font: BODY });
  write(ctx, [['to ', COLOR.brown], [recipient, COLOR.red], [' this year!', COLOR.brown]], 556, { size: 34, weight: 700, font: BODY });
  const note = testMode ? 'Test card: fake pairing' : `Shh... it's a secret! Christmas ${year}`;
  write(ctx, [[note, COLOR.green]], 612, { size: 22, weight: 600, font: BODY });

  const blob = await new Promise((resolve) => { canvas.toBlob(resolve, 'image/png'); });
  if (!blob) throw new Error('The gift card could not be saved as a picture.');
  return new File([blob], `${giver.toLowerCase()}-christmas-gift-card.png`, { type: 'image/png' });
}

// Phones get the share sheet (text it, or save it to Photos). Computers download it.
// Returns false if the person closed the share sheet.
export async function saveCard(file) {
  const onPhone = matchMedia('(pointer: coarse)').matches;
  if (onPhone && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return true;
    } catch (error) {
      if (error.name === 'AbortError') return false;
      // Anything else: fall through and download it.
    }
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
  return true;
}
