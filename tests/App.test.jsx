import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import Modal from 'react-modal';
import toast from 'react-hot-toast';
import App from '../src/components/App/App.jsx';
import { fetchImages } from '../src/services/images.js';
import { createImage, results } from './fixtures.js';

vi.mock('../src/services/images.js', async (importOriginal) => ({
  ...(await importOriginal()),
  fetchImages: vi.fn(),
}));

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

function search(value) {
  fireEvent.change(screen.getByRole('textbox', { name: 'Photo search' }), {
    target: { value },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Search' }));
}

describe('Photo Search', () => {
  let container;

  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    container = document.createElement('div');
    document.body.appendChild(container);
    Modal.setAppElement(container);
    render(<App />, { container });
  });

  afterEach(() => {
    cleanup();
    toast.remove();
    container.remove();
    vi.unstubAllGlobals();
  });

  it('makes no API calls until the user submits a search', () => {
    expect(screen.queryByRole('list', { name: 'Image search results' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Load more' })).toBeNull();
    expect(fetchImages).not.toHaveBeenCalled();
  });

  it('shows a toast for empty or whitespace-only input', async () => {
    search('   ');
    expect(await screen.findByText('Please enter a search term.')).toBeTruthy();
    expect(fetchImages).not.toHaveBeenCalled();
  });

  it('loads the first page, renders thumbnails and avoids duplicate requests', async () => {
    fetchImages.mockResolvedValue(results([createImage('1')]));
    search('  forest  ');
    expect(await screen.findByRole('img', { name: 'Forest 1' })).toBeTruthy();
    expect(fetchImages).toHaveBeenCalledWith('forest', 1, expect.any(AbortSignal));
    search('FOREST');
    expect(fetchImages).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: 'Load more' })).toBeNull();
  });

  it('keeps the old results visible while loading the next page and appends unique images', async () => {
    fetchImages.mockResolvedValueOnce(results([createImage('1')], 2, 2));
    const pending = deferred();
    fetchImages.mockReturnValueOnce(pending.promise);
    search('forest');
    await screen.findByRole('img', { name: 'Forest 1' });
    fireEvent.click(screen.getByRole('button', { name: 'Load more' }));
    expect(screen.getByRole('img', { name: 'Forest 1' })).toBeTruthy();
    expect(screen.getByText('Loading images…')).toBeTruthy();
    expect(fetchImages).toHaveBeenLastCalledWith('forest', 2, expect.any(AbortSignal));
    pending.resolve(results([createImage('1'), createImage('2')], 2, 2));
    expect(await screen.findByRole('img', { name: 'Forest 2' })).toBeTruthy();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.queryByRole('button', { name: 'Load more' })).toBeNull();
  });

  it('clears old results and starts from page one for a different query', async () => {
    fetchImages.mockResolvedValueOnce(results([createImage('1')], 2, 3));
    fetchImages.mockResolvedValueOnce(results([createImage('2', 'Ocean')]));
    search('forest');
    await screen.findByRole('img', { name: 'Forest 1' });
    search('ocean');
    expect(await screen.findByRole('img', { name: 'Ocean 2' })).toBeTruthy();
    expect(screen.queryByRole('img', { name: 'Forest 1' })).toBeNull();
    expect(fetchImages).toHaveBeenLastCalledWith('ocean', 1, expect.any(AbortSignal));
  });

  it('ignores an old response after another search has started', async () => {
    const first = deferred();
    const second = deferred();
    fetchImages.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    search('forest');
    const oldSignal = fetchImages.mock.calls[0][2];
    search('ocean');
    expect(oldSignal.aborted).toBe(true);
    second.resolve(results([createImage('2', 'Ocean')]));
    await screen.findByRole('img', { name: 'Ocean 2' });
    first.resolve(results([createImage('1')]));
    await first.promise;
    expect(screen.queryByRole('img', { name: 'Forest 1' })).toBeNull();
  });

  it('displays no-results feedback and hides pagination for an empty response', async () => {
    fetchImages.mockResolvedValue(results([], 0, 0));
    search('nothing');
    expect(await screen.findByText('No images found')).toBeTruthy();
    expect(screen.queryByRole('list', { name: 'Image search results' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Load more' })).toBeNull();
  });

  it('shows the HTTP error instead of the gallery and retries the failed query', async () => {
    fetchImages.mockRejectedValueOnce({
      response: { data: { message: 'Unsplash request limit reached.' } },
    });
    fetchImages.mockResolvedValueOnce(results([createImage('1')]));
    search('forest');
    expect(await screen.findByText('Unsplash request limit reached.')).toBeTruthy();
    expect(screen.queryByRole('list', { name: 'Image search results' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('img', { name: 'Forest 1' })).toBeTruthy();
  });

  it('retries a failed next page without discarding the preceding page', async () => {
    fetchImages.mockResolvedValueOnce(results([createImage('1')], 2, 2));
    fetchImages.mockRejectedValueOnce(new Error('network error'));
    fetchImages.mockResolvedValueOnce(results([createImage('2')], 2, 2));
    search('forest');
    await screen.findByRole('img', { name: 'Forest 1' });
    fireEvent.click(screen.getByRole('button', { name: 'Load more' }));
    expect(await screen.findByText('Unable to load images')).toBeTruthy();
    expect(screen.queryByRole('img', { name: 'Forest 1' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    await screen.findByRole('img', { name: 'Forest 2' });
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(fetchImages).toHaveBeenLastCalledWith('forest', 2, expect.any(AbortSignal));
  });

  it('opens the regular image, shows metadata and closes via Escape or button', async () => {
    const image = createImage('1');
    fetchImages.mockResolvedValue(results([image]));
    search('forest');
    fireEvent.click(await screen.findByRole('button', { name: 'Forest 1' }));
    const dialog = await screen.findByRole('dialog', { name: 'Image details' });
    expect(within(dialog).getByRole('img').getAttribute('src')).toBe(image.urls.regular);
    expect(within(dialog).getByText('27 likes')).toBeTruthy();
    expect(within(dialog).getByText('A photograph of forest')).toBeTruthy();
    expect(within(dialog).getByRole('link', { name: 'Example Photographer' }).href).toContain(
      'utm_source=neoversity_photo_search',
    );
    fireEvent.keyDown(dialog, { key: 'Escape', code: 'Escape', keyCode: 27 });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    fireEvent.click(screen.getByRole('button', { name: 'Forest 1' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Close image' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});
