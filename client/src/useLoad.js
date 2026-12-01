import { useCallback, useEffect, useState } from 'react';



export function useLoad(load, deps) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let current = true;
    setError('');
    load()
      .then((result) => current && setData(result))
      .catch((err) => current && setError(err.message));
    return () => {
      current = false;
    };
  }, [...deps, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data, error, reload, setData };
}
