import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TodoTree } from "~/components/TodoTree";
import type { TodoNode } from "~/lib/types";

const todos: TodoNode[] = [
  {
    id: "root-1",
    title: "Prepare launch",
    completed: false,
    parentId: "",
    ownerId: "user-1",
    $createdAt: "2026-01-01T00:00:00.000Z",
    $updatedAt: "2026-01-01T00:00:00.000Z",
    children: [
      {
        id: "child-1",
        title: "Write release note",
        completed: false,
        parentId: "root-1",
        ownerId: "user-1",
        $createdAt: "2026-01-01T01:00:00.000Z",
        $updatedAt: "2026-01-01T01:00:00.000Z",
        children: [],
      },
    ],
  },
];

describe("TodoTree", () => {
  it("renders nested todos and creates sub-tasks", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    const onDelete = vi.fn();
    const onToggle = vi.fn();

    render(<TodoTree items={todos} onAdd={onAdd} onDelete={onDelete} onToggle={onToggle} />);

    expect(screen.getByText("Prepare launch")).toBeInTheDocument();
    expect(screen.getByText("Write release note")).toBeInTheDocument();

    await user.click(screen.getAllByRole("button", { name: "Add sub-task" })[0]);
    await user.type(screen.getByPlaceholderText("Break it down into the next step"), "Confirm copy");
    await user.click(screen.getByRole("button", { name: "Save child" }));

    expect(onAdd).toHaveBeenCalledWith("Confirm copy", "root-1");
  });

  it("toggles completion and deletes items", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    const onDelete = vi.fn();
    const onToggle = vi.fn();

    render(<TodoTree items={todos} onAdd={onAdd} onDelete={onDelete} onToggle={onToggle} />);

    await user.click(screen.getAllByRole("button", { name: "Mark as complete" })[0]);
    expect(onToggle).toHaveBeenCalledWith("root-1", true);

    await user.click(screen.getAllByRole("button", { name: "Delete" })[0]);
    expect(onDelete).toHaveBeenCalledWith("root-1");
  });
});
