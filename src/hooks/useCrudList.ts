import { useCallback, useEffect, useState } from "react";

export function useCrudList<T>(loadFn: () => Promise<T[]>) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await loadFn();
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi tải dữ liệu");
    } finally {
      setLoading(false);
    }
  }, [loadFn]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { items, loading, error, reload, setError };
}
