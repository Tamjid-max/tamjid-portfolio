type Hobby = { _key: string; title: string | null; items: string[] | null };

export function Hobbies({ items }: { items: Hobby[] }) {
  return (
    <ul className="mt-4 space-y-4">
      {items.map((h) => (
        <li key={h._key}>
          <p className="font-semibold text-ink">{h.title}</p>
          {h.items?.length ? (
            <ul className="mt-2 flex flex-wrap gap-2">
              {h.items.map((i) => (
                <li key={i} className="rounded-full bg-accent-soft px-3 py-1 text-sm text-accent">
                  {i}
                </li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
