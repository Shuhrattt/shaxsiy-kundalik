// Ekran har safar ko'ringanda (fokusga kelganda) ma'lumotni bazadan qayta yuklaydi.
// Masalan, yozuv qo'shib orqaga qaytilganda ro'yxat avtomatik yangilanadi.

import { useCallback, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

export function useFocusData(loader, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;
  // Eski so'rov kechroq tugasa, yangi natijani bosib ketmasligi uchun.
  const requestIdRef = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const reload = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    try {
      const result = await loaderRef.current();
      if (requestId === requestIdRef.current) {
        setData(result);
        setError(null);
      }
    } catch (err) {
      if (requestId === requestIdRef.current) setError(err);
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }, deps);

  useFocusEffect(
    useCallback(() => {
      reload();
      // Ilova fondan qaytganda ham yangilaymiz: masalan, yarim tundan keyin "bugun" boshqa kun bo'ladi.
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') reload();
      });
      return () => subscription.remove();
    }, [reload])
  );

  return { data, loading, error, reload };
}
