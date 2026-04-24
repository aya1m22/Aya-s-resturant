import { BACKEND_ORIGIN } from '../api';

export const resolveImageUrl = (image) => {
  if (!image) {
    return '';
  }

  if (
    image.startsWith('http://') ||
    image.startsWith('https://') ||
    image.startsWith('data:image')
  ) {
    return image;
  }

  return `${BACKEND_ORIGIN}${image.startsWith('/') ? image : `/${image}`}`;
};
