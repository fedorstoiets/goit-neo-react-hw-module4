import Modal from 'react-modal';
import { unsplashLink } from '../../services/images.js';
import css from './ImageModal.module.css';

export default function ImageModal({ image, onClose }) {
  return (
    <Modal
      isOpen={Boolean(image)}
      onRequestClose={onClose}
      shouldCloseOnEsc
      shouldCloseOnOverlayClick
      contentLabel="Image details"
      className={css.modal}
      overlayClassName={css.overlay}
      bodyOpenClassName={css.bodyOpen}
    >
      {image && (
        <>
          <div className={css.toolbar}>
            <p>Image details</p>
            <button type="button" className={css.close} onClick={onClose} aria-label="Close image">
              Close
            </button>
          </div>
          <div className={css.imageWrapper}>
            <img
              src={image.urls.regular}
              alt={image.alt_description || image.description || 'Photograph'}
            />
          </div>
          <div className={css.details}>
            <p className={css.credit}>
              Photo by{' '}
              <a href={unsplashLink(image.user.links.html)} target="_blank" rel="noreferrer">
                {image.user.name || image.user.username}
              </a>{' '}
              on{' '}
              <a href={unsplashLink(image.links.html)} target="_blank" rel="noreferrer">
                Unsplash
              </a>
            </p>
            {image.description && <p className={css.description}>{image.description}</p>}
            <div className={css.metadata}>
              <span>{image.likes.toLocaleString()} likes</span>
              <span>
                {image.width.toLocaleString()} × {image.height.toLocaleString()} px
              </span>
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}
