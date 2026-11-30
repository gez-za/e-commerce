import sharp from "sharp";

const px = (buf, info, x, y) => {
  const i = (y * info.width + x) * info.channels;
  return "#" + [buf[i], buf[i + 1], buf[i + 2]].map((v) => v.toString(16).padStart(2, "0")).join("");
};

const isOrange = (buf, info, x, y) => {
  const i = (y * info.width + x) * info.channels;
  const [r, g, b] = [buf[i], buf[i + 1], buf[i + 2]];
  return r > 150 && g > 60 && g < 130 && b < 90;
};

// 1. hero stage region (right half) — must be white, no grey box
{
  const { data, info } = await sharp(".logs/shots2/hero-r1.png").raw().toBuffer({ resolveWithObject: true });
  const samples = [];
  let grey = 0;
  let total = 0;
  for (let y = 150; y < 900; y += 25) {
    for (let x = 740; x < 1420; x += 25) {
      total++;
      const i = (y * info.width + x) * info.channels;
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      // light grey #f2f2f2-ish but not pure white and not the shoe (shoe has color/dark)
      if (r > 235 && r < 250 && Math.abs(r - g) < 4 && Math.abs(g - b) < 4) grey++;
    }
  }
  console.log(`HERO right-half: ${grey}/${total} light-grey px (box removed if low)`);
  console.log("HERO corners:", px(data, info, 760, 160), px(data, info, 1400, 160), px(data, info, 760, 880));
}

// 2. orders page active filter tab must be orange
{
  const { data, info } = await sharp(".logs/shots2/aorders-r1.png").raw().toBuffer({ resolveWithObject: true });
  let orange = 0;
  for (let y = 200; y < 300; y++) {
    for (let x = 300; x < 520; x++) if (isOrange(data, info, x, y)) orange++;
  }
  console.log("ORDERS active tab orange px:", orange);
}

// 3. admin sidebar black + accent bar + active item orange
{
  const { data, info } = await sharp(".logs/shots2/adash-r1.png").raw().toBuffer({ resolveWithObject: true });
  let black = 0, orange = 0;
  for (let y = 100; y < 900; y += 3) {
    for (let x = 40; x < 260; x += 3) {
      const i = (y * info.width + x) * info.channels;
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      if (r < 40 && g < 40 && b < 40) black++;
      if (isOrange(data, info, x, y)) orange++;
    }
  }
  console.log(`ADMIN sidebar: black=${black} orange=${orange} sample=${px(data, info, 150, 300)}`);
}

// 4. homepage mid: brand story section white, no grey band
{
  const { data, info } = await sharp(".logs/shots2/mid-r1.png").raw().toBuffer({ resolveWithObject: true });
  console.log("MID samples:", px(data, info, 200, 700), px(data, info, 720, 700), px(data, info, 1240, 700));
}
