import { useEffect, useRef, useState } from 'react';
import { Toaster } from 'react-hot-toast';
import SearchBar from '../SearchBar/SearchBar.jsx';
import ImageGallery from '../ImageGallery/ImageGallery.jsx';
import Loader from '../Loader/Loader.jsx';
import ErrorMessage from '../ErrorMessage/ErrorMessage.jsx';
import LoadMoreBtn from '../LoadMoreBtn/LoadMoreBtn.jsx';
import ImageModal from '../ImageModal/ImageModal.jsx';
import { fetchImages } from '../../services/images.js';
import css from './App.module.css';

export default function App() {
  const [query, setQuery] = useState('');
  const [images, setImages] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const activeRequest = useRef(null);

  useEffect(() => {
    return () => activeRequest.current?.abort();
  }, []);

  async function requestPage(searchTerm, nextPage) {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    setIsLoading(true);
    setError(null);

    try {
      const data = await fetchImages(searchTerm, nextPage, controller.signal);
      if (controller.signal.aborted) return;

      setImages((previous) => {
        const combined = nextPage === 1 ? data.results : [...previous, ...data.results];
        return Array.from(new Map(combined.map((image) => [image.id, image])).values());
      });
      setPage(nextPage);
      setTotalPages(data.total_pages);
      setTotal(data.total);
    } catch (requestError) {
      if (controller.signal.aborted) return;
      setError({
        page: nextPage,
        message: requestError.response?.data?.message || 'Could not load images. Please try again.',
      });
    } finally {
      if (activeRequest.current === controller) {
        activeRequest.current = null;
        setIsLoading(false);
      }
    }
  }

  function handleSearch(searchTerm) {
    if (searchTerm.toLowerCase() === query.toLowerCase()) {
      if (error && !isLoading) void requestPage(query, error.page);
      return;
    }

    setQuery(searchTerm);
    setImages([]);
    setPage(0);
    setTotalPages(0);
    setTotal(0);
    setSelectedImage(null);
    void requestPage(searchTerm, 1);
  }

  function handleLoadMore() {
    if (activeRequest.current || isLoading || error || page >= totalPages) return;
    void requestPage(query, page + 1);
  }

  return (
    <>
      <SearchBar onSubmit={handleSearch} />
      <Toaster position="top-right" />
      <main className={css.main}>
        {!query && (
          <section className={css.empty}>
            <h1>Find your next image</h1>
            <p>Search for a subject, place or idea to explore photographs.</p>
          </section>
        )}

        {query && !error && (
          <div className={css.resultsHeader}>
            <h1>{query}</h1>
            {images.length > 0 && (
              <span role="status">
                {images.length.toLocaleString()} of {total.toLocaleString()} photos
              </span>
            )}
          </div>
        )}

        {error ? (
          <ErrorMessage
            message={error.message}
            onRetry={() => void requestPage(query, error.page)}
          />
        ) : (
          <>
            {images.length > 0 && <ImageGallery images={images} onImageClick={setSelectedImage} />}
            {!isLoading && query && page > 0 && images.length === 0 && (
              <section className={css.empty} role="status">
                <h2>No images found</h2>
                <p>Try a different search term.</p>
              </section>
            )}
            {isLoading && <Loader />}
            {images.length > 0 && page < totalPages && !isLoading && (
              <LoadMoreBtn onClick={handleLoadMore} />
            )}
          </>
        )}
      </main>
      <ImageModal image={selectedImage} onClose={() => setSelectedImage(null)} />
    </>
  );
}
