import Poster from '../models/Poster.js';
import axios from "axios";
import { createCanvas, loadImage, registerFont } from "canvas";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* ---------------- FONTS ---------------- */
registerFont(path.join(__dirname, "../assets/fonts/Poppins-Bold.ttf"), { family: "PoppinsBold" });
registerFont(path.join(__dirname, "../assets/fonts/Poppins-Regular.ttf"), { family: "Poppins" });


/* ---------------- SMART IMAGE PROMPT ---------------- */
function buildImagePrompt(topic) {
  const t = topic.toLowerCase();

  if (t.includes("food"))
    return "gourmet dishes, street food market, colorful plates, restaurant photography, food close-up, depth of field, professional food photography, sharp focus";

  if (t.includes("tech") || t.includes("ai"))
    return "futuristic technology workspace, hologram screens, neon lighting, coding setup, modern office, cyber blue lighting";

  if (t.includes("music") || t.includes("dj") || t.includes("concert"))
    return "dj stage, speakers, concert lights, night party atmosphere, crowd dancing, vibrant lighting";

  if (t.includes("business") || t.includes("startup"))
    return "corporate meeting room, professionals discussion, handshake deal, startup presentation, modern office";

  if (t.includes("art") || t.includes("design"))
    return "creative studio workspace, painting canvas, design desk, colorful artistic environment";

  return `${topic}, professional photography, centered subject, minimal background`;
}


/* ---------------- COLOR THEMES ---------------- */
function getTheme(topic) {
  const t = topic.toLowerCase();

  if (t.includes("food")) return { primary:"#ff7a18", secondary:"#ffb347", bg:"#fff6ec" };
  if (t.includes("tech") || t.includes("ai")) return { primary:"#00e5ff", secondary:"#0066ff", bg:"#0b1220" };
  if (t.includes("music")) return { primary:"#ff00cc", secondary:"#3333ff", bg:"#0d001a" };

  return { primary:"#00c6ff", secondary:"#0072ff", bg:"#111827" };
}


/* ---------------- TAGLINE ---------------- */
function tagline(topic){
  const t=topic.toLowerCase();
  if(t.includes("food")) return "Taste The Celebration";
  if(t.includes("tech")||t.includes("ai")) return "Where Innovation Meets Future";
  if(t.includes("music")) return "Feel The Beat Live";
  if(t.includes("business")) return "Build. Connect. Grow.";
  return "Experience Something Amazing";
}


/* ---------------- TEXT WRAP ---------------- */
function wrapText(ctx, text, x, y, maxWidth, lineHeight){
  const words=text.split(" ");
  let line="";
  for(let n=0;n<words.length;n++){
    const testLine=line+words[n]+" ";
    if(ctx.measureText(testLine).width>maxWidth && n>0){
      ctx.fillText(line,x,y);
      line=words[n]+" ";
      y+=lineHeight;
    }else line=testLine;
  }
  ctx.fillText(line,x,y);
}


/* ---------------- MAIN GENERATOR ---------------- */
export const generatePoster = async (req,res)=>{
try{
  const {topic,style}=req.body;
  if(!topic||!style) return res.status(400).json({message:"Topic & style required"});

  const theme=getTheme(topic);
  const quote=tagline(topic);

  /* ---------- IMAGE ---------- */
  const imgPrompt=buildImagePrompt(topic);
  const url=`https://image.pollinations.ai/prompt/${encodeURIComponent(imgPrompt)}?width=768&height=768&seed=${Date.now()}`;
  const response=await axios.get(url,{responseType:"arraybuffer"});
  const hero=await loadImage(response.data);

  /* ---------- CANVAS ---------- */
  const canvas=createCanvas(1024,1024);
  const ctx=canvas.getContext("2d");

  /* BACKGROUND */
  ctx.fillStyle=theme.bg;
  ctx.fillRect(0,0,1024,1024);

  /* gradient overlay */
  const gradient=ctx.createLinearGradient(0,0,1024,1024);
  gradient.addColorStop(0,theme.primary);
  gradient.addColorStop(1,theme.secondary);
  ctx.globalAlpha=0.18;
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,1024,1024);
  ctx.globalAlpha=1;

  /* top accent bar */
  ctx.fillStyle=theme.primary;
  ctx.fillRect(0,0,1024,140);

  /* image card */
  ctx.save();
  ctx.shadowColor="rgba(0,0,0,0.35)";
  ctx.shadowBlur=35;
  ctx.fillStyle="#ffffff";
  ctx.fillRect(140,220,744,544);
  ctx.drawImage(hero,160,240,704,504);
  ctx.restore();

  /* TITLE */
  ctx.fillStyle="#ffffff";
  ctx.font="bold 60px PoppinsBold";
  ctx.textAlign="center";
  wrapText(ctx,topic.toUpperCase(),512,90,900,70);

  /* TAGLINE */
  ctx.fillStyle=theme.primary;
  ctx.font="36px Poppins";
  ctx.fillText(quote,512,820);

  /* STYLE */
  ctx.fillStyle="#ffffff";
  ctx.font="26px Poppins";
  ctx.fillText(style,512,860);

  /* FOOTER */
  ctx.fillStyle="rgba(255,255,255,0.7)";
  ctx.font="20px Poppins";
  ctx.fillText("Powered by DocuMind AI",512,960);

  /* EXPORT */
  const buffer=canvas.toBuffer("image/png");
  const base64Image=`data:image/png;base64,${buffer.toString("base64")}`;

  const newPoster=await Poster.create({prompt:topic,imageUrl:base64Image});
  res.json({imageUrl:base64Image,posterId:newPoster._id});

}catch(error){
  console.error("POSTER ERROR:",error);
  res.status(500).json({message:"Poster generation failed"});
}
};
