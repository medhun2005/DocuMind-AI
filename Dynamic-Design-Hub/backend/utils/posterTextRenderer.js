import { createCanvas, loadImage } from "canvas";

export async function addPosterText(imageBuffer, topic, style) {

  const img = await loadImage(imageBuffer);

  const canvas = createCanvas(img.width, img.height);
  const ctx = canvas.getContext("2d");

  // Draw background image
  ctx.drawImage(img, 0, 0);

  // dark gradient for readability
  const gradient = ctx.createLinearGradient(0, 0, 0, img.height);
  gradient.addColorStop(0, "rgba(0,0,0,0.55)");
  gradient.addColorStop(1, "rgba(0,0,0,0.85)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, img.width, img.height);

  // Title
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.font = "bold 90px Arial";
  ctx.fillText(topic.toUpperCase(), img.width / 2, img.height * 0.25);

  // Subtitle
  ctx.font = "40px Arial";
  ctx.fillText(style, img.width / 2, img.height * 0.35);

  // Footer
  ctx.font = "30px Arial";
  ctx.fillText("Join Us Today", img.width / 2, img.height * 0.85);

  return canvas.toBuffer("image/png");
}
