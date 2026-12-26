import { useEffect } from 'react';

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | Cube Solve Guide` : 'Cube Solve Guide';
  }, [title]);
}
