import { ConvexReactClient } from 'convex/react';

const url = import.meta.env.VITE_CONVEX_URL;

/** Single Convex client for the app, or null when the URL is not set. */
export const convex = url ? new ConvexReactClient(url) : null;

export default convex;
