import { useState } from 'react';
import toast from 'react-hot-toast';
import css from './SearchBar.module.css';

export default function SearchBar({ onSubmit }) {
  const [value, setValue] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const searchTerm = value.trim();
    if (!searchTerm) {
      toast.error('Please enter a search term.');
      return;
    }
    onSubmit(searchTerm);
  }

  return (
    <header className={css.header}>
      <form className={css.form} onSubmit={handleSubmit}>
        <label htmlFor="image-search" className={css.label}>
          Photo search
        </label>
        <input
          id="image-search"
          className={css.input}
          type="text"
          autoComplete="off"
          autoFocus
          maxLength={200}
          placeholder="Search images and photos"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        <button type="submit" className={css.button}>
          Search
        </button>
      </form>
    </header>
  );
}
