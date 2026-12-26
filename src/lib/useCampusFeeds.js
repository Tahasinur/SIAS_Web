import { useApi } from './api';

/** Combines the same feed from UIU and CIAC. One site being down never hides the other. */
export function useCampusFeed(name) {
  const uiu = useApi(`/feeds/uiu/${name}`);
  const ciac = useApi(`/feeds/ciac/${name}`);
  const failed = [uiu.error && 'UIU', ciac.error && 'CIAC'].filter(Boolean);
  return {
    items: [...(uiu.data?.items || []), ...(ciac.data?.items || [])],
    loading: uiu.loading || ciac.loading,
    failed,
    reload: () => {
      uiu.reload();
      ciac.reload();
    },
  };
}
