import { ClipLoader } from 'react-spinners';
import css from './Loader.module.css';

export default function Loader() {
  return (
    <div className={css.loader} role="status">
      <ClipLoader color="#286655" size={32} aria-hidden="true" />
      <span>Loading images…</span>
    </div>
  );
}
