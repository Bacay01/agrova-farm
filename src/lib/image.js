// Center-crops an image to a square and shrinks it to `size` px JPEG in the browser.
// A 5 MB phone photo becomes ~30 KB before it ever leaves the phone.
export async function squareJpeg(source, size = 320, quality = 0.85) {
  let bitmap;
  if (source instanceof Blob) {
    bitmap = await createImageBitmap(source, { imageOrientation: "from-image" });
  } else {
    bitmap = source; // a <video> or <canvas> element
  }
  const w = bitmap.videoWidth || bitmap.width;
  const h = bitmap.videoHeight || bitmap.height;
  const side = Math.min(w, h);

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, (w - side) / 2, (h - side) / 2, side, side, 0, 0, size, size);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not process photo"))), "image/jpeg", quality)
  );
}
