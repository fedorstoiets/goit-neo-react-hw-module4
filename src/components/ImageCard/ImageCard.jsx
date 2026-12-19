import { unsplashLink } from '../../services/images.js';
import css from './ImageCard.module.css';

export default function ImageCard({ image, onClick }) {
  const description = image.alt_description || image.description || 'Photograph';
  const photographer = image.user.name || image.user.username;

  return (
    <div className={css.card}>
      <button type="button" className={css.imageButton} onClick={onClick}>
        <img src={image.urls.small} alt={description} loading="lazy" />
      </button>
      <p className={css.credit}>
        Photo by{' '}
        <a href={unsplashLink(image.user.links.html)} target="_blank" rel="noreferrer">
          {photographer}
        </a>{' '}
        on{' '}
        <a href={unsplashLink()} target="_blank" rel="noreferrer">
          Unsplash
        </a>
      </p>
    </div>
  );
}
