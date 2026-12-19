const pixel =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j5r8AAAAASUVORK5CYII=';

export function createImage(id, label = 'Forest') {
  return {
    id,
    alt_description: `${label} ${id}`,
    description: `A photograph of ${label.toLowerCase()}`,
    urls: { small: pixel, regular: pixel + '#regular' },
    likes: 27,
    width: 3000,
    height: 2000,
    links: { html: 'https://unsplash.com/photos/example' },
    user: { name: 'Example Photographer', links: { html: 'https://unsplash.com/@example' } },
  };
}

export function results(images, totalPages = 1, total = images.length) {
  return { results: images, total_pages: totalPages, total };
}
