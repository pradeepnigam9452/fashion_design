import { useEffect } from 'react';

const useDocumentTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} — MAISON` : 'MAISON — Haute Couture & Luxury Fashion Atelier';
  }, [title]);
};

export default useDocumentTitle;
