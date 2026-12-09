"use client";

import { Filter } from "@/components/Filter";
import { WorkCard } from "@/components/cards";
import type { ProjectListQueryResult } from "@/sanity/types";

type P = ProjectListQueryResult[number];

export function ProjectGrid({ items }: { items: P[] }) {
  return (
    <Filter
      items={items}
      label="projects"
      categories={(p: P) => p.category}
      text={(p: P) => [p.title, p.summary, p.category, ...(p.technologies || [])].join(" ")}
      render={(list) => (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <WorkCard key={p._id} item={p} base="/projects" label={p.category} />
          ))}
        </div>
      )}
    />
  );
}
