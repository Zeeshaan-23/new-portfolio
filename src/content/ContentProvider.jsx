import { useMemo } from 'react';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { portfolioData } from '../data/portfolioData';
import { convex } from '../lib/convex';
import { ContentContext, buildContent } from './contentContext';

function LiveContentProvider({ children }) {
  const live = useQuery(api.content.get);
  const photos = useQuery(api.gallery.list);

  const value = useMemo(
    () =>
      buildContent(portfolioData, live?.content ?? null, photos ?? null, {
        loading: live === undefined || photos === undefined,
        updatedAt: live?.updatedAt ?? null
      }),
    [live, photos]
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

/** Supplies live Convex content to public pages, with static data as fallback. */
export default function ContentProvider({ children }) {
  if (convex === null) {
    const value = buildContent(portfolioData, null, null);
    return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
  }

  return <LiveContentProvider>{children}</LiveContentProvider>;
}
