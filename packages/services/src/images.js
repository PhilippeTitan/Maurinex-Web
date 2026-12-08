// Image bindings for the service catalogue. Kept apart from catalog.js so that
// the build-time i18n guard can import the structure without needing a Vite
// asset loader for .webp/.jpeg.

import WebDevImg from './assets/Web Development.webp';
import VideoEditImg from './assets/Video Editing.webp';
import StreamImg from './assets/Streaming Setup.webp';
import TechImg from './assets/Tech Support.webp';
import MediaManagementImg from './assets/Maurinex Media Management.webp';
import BrandImg from './assets/Brand & Identity.jpeg';

export const IMAGES = {
  web: WebDevImg,
  video: VideoEditImg,
  'media-management': MediaManagementImg,
  stream: StreamImg,
  tech: TechImg,
};

// Imported by the original catalogue but not attached to any tier. Preserved
// rather than deleted — it is real brand artwork.
export const BRAND_IMAGE = BrandImg;
