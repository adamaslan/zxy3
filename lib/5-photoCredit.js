// Photo credit for the gallery's exhibition photos, per Adam (Dec 4, 2026):
// credit the photos to Adam Aslan. A photo whose original Instagram caption
// named a different photographer keeps that credit instead.
export const PHOTO_CREDIT = "Adam Aslan";

export function withPhotoCredit(photos) {
  return photos.map((p) => ({ ...p, credit: p.credit || PHOTO_CREDIT }));
}
