import { useCallback, useEffect, useState } from 'react';
import { fetchAllWindows, windowsForSpace } from '../services/availability';

/** Janelas de disponibilidade de todos os espaços (GET /spaces/availability). */
export default function useAvailability() {
  const [all, setAll] = useState([]);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let alive = true;
    fetchAllWindows()
      .then((rows) => alive && setAll(rows))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [version]);

  const windowsOf = useCallback((spaceId) => windowsForSpace(all, spaceId), [all]);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { windowsOf, reload };
}
