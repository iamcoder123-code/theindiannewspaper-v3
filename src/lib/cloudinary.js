import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export { cloudinary };

const PRESETS = {
  hero: "c_fill,g_auto,f_auto,q_auto:good,w_1600,h_900",
  lead: "c_fill,g_auto,f_auto,q_auto:good,w_1200,h_750",
  portrait: "c_fill,g_auto,f_auto,q_auto:good,w_800,h_1000",
  spine: "c_fill,g_auto,f_auto,q_auto:good,w_900,h_1100",
  thumb: "c_fill,g_auto,f_auto,q_auto:eco,w_240,h_240",
  og: "c_fill,g_auto,f_jpg,q_auto:good,w_1200,h_675",
};

/**
 * Cloudinary URL ko automatically required aspect ratio aur WebP me transform karta hai.
 * Non-Cloudinary URLs ko bina chhede wapas return kar deta hai.
 */
export function getOptimizedImage(url, variant = "hero") {
  if (!url || typeof url !== "string") return "";
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }

  const transform = PRESETS[variant] || PRESETS.hero;
  return url.replace("/upload/", `/upload/${transform}/`);
}