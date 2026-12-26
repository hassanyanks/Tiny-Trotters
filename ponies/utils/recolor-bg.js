import { Jimp } from 'jimp';

async function replaceBackground(inputPath, outputPath) {
  const image = await Jimp.read(inputPath);
  const { width, height, data } = image.bitmap;

  // Target color: #6c2e1f -> 
  const targetR = 108;
  const targetG = 46;
  const targetB = 31;

  // Sample the top-left pixel (0, 0) as the existing background color
  const bgR = data[0];
  const bgG = data[1];
  const bgB = data[2];

  // Tolerance handles slight JPEG/PNG compression artifacts around edges (0 = exact match)
  const tolerance = 25;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const isBackground =
      Math.abs(r - bgR) <= tolerance &&
      Math.abs(g - bgG) <= tolerance &&
      Math.abs(b - bgB) <= tolerance;

    if (isBackground) {
      data[i] = targetR;     // Red
      data[i + 1] = targetG; // Green
      data[i + 2] = targetB; // Blue
      data[i + 3] = 255;     // Fully opaque (set to 0 if you prefer transparency)
    }
  }

  await image.write(outputPath);
  console.log(`Saved updated image to ${outputPath}`);
}

// Run on your images
replaceBackground('../public/images/red_orange_leaves_left_and_right.png', '../public/images/red_orange_leaves_left_and_right_liver_bg.png');
