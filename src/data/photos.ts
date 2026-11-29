// Gathering photos. Empty on purpose: Cheryl and King will add real photos
// later, with consent from everyone identifiable in them. The photo strip
// renders ONLY when this list is non-empty — while it is empty, the section
// stays hidden and the site shows no placeholder and no stock photo, ever.
//
// To add a photo (see README "Adding a gathering photo" for the full steps):
// 1. Save the photo as WebP under public/photos/ (well under ~200 KB).
// 2. Add one entry here: { src: 'photos/your-file.webp', width, height,
//    alt: 'What is actually in the photo, plainly.', caption: 'One short
//    line about what is happening.' }
// 3. Confirm written consent from everyone identifiable in the photo, and
//    keep that consent with the fellowship — the caption must never invent
//    names, dates, or attendance numbers.
export type GalleryPhoto = {
  src: string
  width: number
  height: number
  alt: string
  caption: string
}

export const GALLERY_PHOTOS: GalleryPhoto[] = []
