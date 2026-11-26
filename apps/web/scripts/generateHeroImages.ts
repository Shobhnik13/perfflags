import {mkdir} from 'node:fs/promises';
import path from 'node:path';

import sharp from 'sharp';

const imageWidth = 2400;
const imageHeight = 1600;
const outputDirectory = path.resolve(import.meta.dirname, '../public/images');

const productSceneSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${imageWidth}" height="${imageHeight}">
  <defs>
    <linearGradient id="backdrop" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f4e9dc"/>
      <stop offset="1" stop-color="#c9b29b"/>
    </linearGradient>
    <radialGradient id="shoeBody" cx="0.4" cy="0.35" r="0.8">
      <stop offset="0" stop-color="#ff7a59"/>
      <stop offset="1" stop-color="#9c2f1a"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#backdrop)"/>
  <ellipse cx="1200" cy="1250" rx="900" ry="110" fill="#000" opacity="0.18"/>
  <path d="M420 1080 C 520 760, 900 640, 1240 720 C 1500 780, 1700 880, 1980 960 C 2060 990, 2060 1120, 1960 1150 L 520 1180 C 440 1180, 400 1130, 420 1080 Z" fill="url(#shoeBody)"/>
  <path d="M520 1150 L 1980 1120 L 1990 1190 L 510 1220 Z" fill="#f7f3ee"/>
  <circle cx="1180" cy="860" r="22" fill="#fff" opacity="0.9"/>
  <circle cx="1290" cy="880" r="22" fill="#fff" opacity="0.9"/>
  <circle cx="1400" cy="905" r="22" fill="#fff" opacity="0.9"/>
</svg>`;

const grainPixels = Buffer.alloc(imageWidth * imageHeight * 3);
for (let pixelOffset = 0; pixelOffset < grainPixels.length; pixelOffset += 1) {
  grainPixels[pixelOffset] = 128 + Math.round((Math.random() - 0.5) * 48);
}

const grainLayer = await sharp(grainPixels, {raw: {width: imageWidth, height: imageHeight, channels: 3}})
  .png()
  .toBuffer();

const heroScene = await sharp(Buffer.from(productSceneSvg))
  .composite([{input: grainLayer, blend: 'overlay'}])
  .toBuffer();

await mkdir(outputDirectory, {recursive: true});

const jpegInfo = await sharp(heroScene).jpeg({quality: 95, chromaSubsampling: '4:4:4'}).toFile(path.join(outputDirectory, 'hero.jpg'));
const avifInfo = await sharp(heroScene).resize({width: 1600}).avif({quality: 72, effort: 4}).toFile(path.join(outputDirectory, 'hero.avif'));

console.log(`hero.jpg ${(jpegInfo.size / 1024).toFixed(0)} KB, hero.avif ${(avifInfo.size / 1024).toFixed(0)} KB`);
