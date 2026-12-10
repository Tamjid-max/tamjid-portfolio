"use client";

import { Filter } from "@/components/Filter";
import { PublicationItem } from "@/components/cards";
import type { PublicationsQueryResult } from "@/sanity/types";

type P = PublicationsQueryResult[number];

export function PublicationList({ items }: { items: P[] }) {
  return (
    <Filter
      items={items}
      label="publications"
      categories={(p: P) => p.type}
      text={(p: P) => [p.title, p.venue, p.year, ...(p.authors || [])].join(" ")}
      render={(list) => (
        <div>
          {list.map((p) => (
            <PublicationItem key={p._id} pub={p} />
          ))}
        </div>
      )}
    />
  );
}
