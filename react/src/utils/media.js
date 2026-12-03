// Kép és videó előkészítése a poszthoz. A backend csak egy szöveget (ImageUrl) fogad,
// ezért a fájlt "data URL" szöveggé alakítjuk. A kép előtte kisebb méretre tömörül.
const MAX_IMAGE_DIMENSION = 1280;
const IMAGE_QUALITY = 0.8;
const MAX_VIDEO_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_MEGABYTES = MAX_VIDEO_BYTES / (1024 * 1024);
const VIDEO_URL_PATTERN = /\.(mp4|webm|ogg)$/i;

const UNSUPPORTED_FILE_MESSAGE = "Csak kép vagy videó tölthető fel.";
const IMAGE_READ_ERROR_MESSAGE = "A képet nem sikerült beolvasni.";
const VIDEO_TOO_LARGE_MESSAGE = `A videó legfeljebb ${MAX_VIDEO_MEGABYTES} MB lehet.`;

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(IMAGE_READ_ERROR_MESSAGE));
    reader.readAsDataURL(file);
  });
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(IMAGE_READ_ERROR_MESSAGE));
    };
    image.src = objectUrl;
  });
}

// A kép hosszabbik oldalát a MAX_IMAGE_DIMENSION-ra csökkenti, és JPEG-gé alakítja.
async function compressImage(file) {
  const image = await loadImage(file);
  const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(image.width, image.height));

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);

  const context = canvas.getContext("2d");
  context.fillStyle = "#fff"; // az átlátszó részek a JPEG-ben ne legyenek feketék
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  return canvas.toDataURL("image/jpeg", IMAGE_QUALITY);
}

// Hibát dob, ha a fájl nem kép vagy videó, vagy a videó túl nagy.
export async function prepareMedia(file) {
  if (file.type.startsWith("image/")) return compressImage(file);

  if (file.type.startsWith("video/")) {
    if (file.size > MAX_VIDEO_BYTES) throw new Error(VIDEO_TOO_LARGE_MESSAGE);
    return readAsDataUrl(file);
  }

  throw new Error(UNSUPPORTED_FILE_MESSAGE);
}

export function isVideoUrl(url) {
  return url.startsWith("data:video/") || VIDEO_URL_PATTERN.test(url);
}