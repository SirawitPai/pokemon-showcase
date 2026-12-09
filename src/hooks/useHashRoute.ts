import { useCallback, useEffect, useState } from "react";

export type Route = "collection" | "items" | "balls" | "regions" | "team";

export const ROUTE_HASH: Record<Route, string> = {
  collection: "#/",
  items: "#/items",
  balls: "#/balls",
  regions: "#/regions",
  team: "#/team",
};

function readRoute(): Route {
  const path = window.location.hash.replace(/^#/, "");
  if (path.startsWith("/team")) return "team";
  if (path.startsWith("/items")) return "items";
  if (path.startsWith("/balls")) return "balls";
  if (path.startsWith("/regions")) return "regions";
  return "collection";
}

/** A handful of pages is fine for a hash route; no router dependency needed. */
export function useHashRoute(): [Route, (route: Route) => void] {
  const [route, setRoute] = useState<Route>(readRoute);

  useEffect(() => {
    const onChange = () => setRoute(readRoute());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  const navigate = useCallback((next: Route) => {
    const hash = ROUTE_HASH[next];
    if (window.location.hash !== hash) window.location.hash = hash;
    setRoute(next);
  }, []);

  return [route, navigate];
}
