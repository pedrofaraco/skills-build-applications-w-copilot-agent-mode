import { ReactNode, useCallback, useEffect, useState } from 'react';

type Props = {
  title: string;
  description: string;
  emptyMessage: string;
  children?: (data: unknown) => ReactNode;
  loadData?: () => Promise<unknown>;
};

export function CapabilityCard({ title, description, emptyMessage, children, loadData }: Props) {
  const [data, setData] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const memoizedLoadData = useCallback(() => loadData?.(), []);

  useEffect(() => {
    if (!memoizedLoadData) {
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await memoizedLoadData();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [memoizedLoadData]);

  const content =
    loading ? (
      <p role="status">Loading...</p>
    ) : error ? (
      <p role="alert">Unable to load data: {error}</p>
    ) : data === null ? (
      <p>{emptyMessage}</p>
    ) : children ? (
      children(data)
    ) : null;

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {content}
      </div>
    </section>
  );
}
