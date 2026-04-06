import { useEffect, useState } from "react";
import clsx from "clsx";
import type { TodoNode } from "~/lib/types";

type TodoTreeProps = {
  items: TodoNode[];
  emptyMessage?: string;
  highlightId?: string | null;
  onAdd: (title: string, parentId?: string) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string, completed: boolean) => void;
};

export function TodoTree({
  items,
  emptyMessage = "Start with your first todo.",
  highlightId,
  onAdd,
  onDelete,
  onToggle,
}: TodoTreeProps) {
  useEffect(() => {
    if (!highlightId) {
      return;
    }

    const node = document.querySelector<HTMLElement>(`[data-todo-id="${highlightId}"]`);
    node?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [highlightId]);

  if (!items.length) {
    return (
      <div className="rounded-3xl border border-dashed border-ink/15 bg-mist/70 px-6 py-10 text-center text-sm text-ink/70">
        {emptyMessage}
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {items.map((item) => (
        <TodoItem key={item.id} item={item} level={0} onAdd={onAdd} onDelete={onDelete} onToggle={onToggle} />
      ))}
    </ul>
  );
}

function TodoItem({
  item,
  level,
  onAdd,
  onDelete,
  onToggle,
}: {
  item: TodoNode;
  level: number;
  onAdd: (title: string, parentId?: string) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string, completed: boolean) => void;
}) {
  const [title, setTitle] = useState("");
  const [isAddingChild, setIsAddingChild] = useState(false);

  const submitChild = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextTitle = title.trim();

    if (!nextTitle) {
      return;
    }

    onAdd(nextTitle, item.id);
    setTitle("");
    setIsAddingChild(false);
  };

  return (
    <li className="space-y-3" data-todo-id={item.id}>
      <article
        className={clsx(
          "rounded-3xl border bg-white/90 px-4 py-4 transition",
          item.completed ? "border-ocean/20 bg-ocean/5" : "border-ink/10",
        )}
        style={{ marginLeft: `${Math.min(level, 4) * 1.25}rem` }}
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-3">
            <button
              aria-label={item.completed ? "Mark as incomplete" : "Mark as complete"}
              className={clsx(
                "mt-0.5 h-6 w-6 rounded-full border transition",
                item.completed ? "border-ocean bg-ocean" : "border-ink/20 bg-white",
              )}
              onClick={() => onToggle(item.id, !item.completed)}
              type="button"
            >
              <span className="sr-only">{item.completed ? "Completed" : "Incomplete"}</span>
            </button>
            <div>
              <p className={clsx("text-sm font-medium", item.completed && "text-ink/50 line-through")}>
                {item.title}
              </p>
              <p className="mt-1 text-xs uppercase tracking-[0.24em] text-ink/45">
                {item.children.length} sub-task{item.children.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="button-secondary !py-2" onClick={() => setIsAddingChild((value) => !value)} type="button">
              {isAddingChild ? "Close" : "Add sub-task"}
            </button>
            <button className="button-secondary !py-2" onClick={() => onDelete(item.id)} type="button">
              Delete
            </button>
          </div>
        </div>
        {isAddingChild ? (
          <form className="mt-4 flex flex-col gap-3 md:flex-row" onSubmit={submitChild}>
            <input
              className="field"
              maxLength={120}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Break it down into the next step"
              value={title}
            />
            <button className="button-primary whitespace-nowrap" type="submit">
              Save child
            </button>
          </form>
        ) : null}
      </article>
      {item.children.length ? (
        <ul className="space-y-3">
          {item.children.map((child) => (
            <TodoItem
              key={child.id}
              item={child}
              level={level + 1}
              onAdd={onAdd}
              onDelete={onDelete}
              onToggle={onToggle}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

