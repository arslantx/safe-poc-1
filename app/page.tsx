"use client";

import { useEffect, useState, type FormEvent } from "react";

type Todo = {
  id: string;
  title: string;
};

const STORAGE_KEY = "safe-poc-1:items";

function isTodo(value: unknown): value is Todo {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const todo = value as Partial<Todo>;
  return typeof todo.id === "string" && typeof todo.title === "string";
}

function createTodoId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    try {
      const storedTodos = window.localStorage.getItem(STORAGE_KEY);
      const parsedTodos: unknown = storedTodos ? JSON.parse(storedTodos) : [];

      if (Array.isArray(parsedTodos)) {
        setTodos(parsedTodos.filter(isTodo));
      }
    } catch {
      setTodos([]);
    } finally {
      setIsReady(true);
    }
  }, []);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch {
      // Storage can be unavailable in a browser's private mode.
    }
  }, [isReady, todos]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      return;
    }

    setTodos((currentTodos) => [
      {
        id: createTodoId(),
        title: trimmedTitle,
      },
      ...currentTodos,
    ]);
    setTitle("");
  }

  return (
    <main className="flex min-h-screen justify-center bg-md-bg px-5 py-[clamp(24px,6vh,80px)]">
      <section
        className="relative w-full max-w-[680px] overflow-hidden rounded-[28px] bg-md-surface shadow-md-elevation-2 before:block before:h-1 before:bg-[linear-gradient(90deg,var(--color-md-blue)_0_25%,var(--color-md-red)_25%_50%,var(--color-md-yellow)_50%_75%,var(--color-md-green)_75%_100%)] before:content-['']"
        aria-labelledby="page-title"
      >
        <header className="flex items-start justify-between gap-5 px-10 pt-10 pb-7 max-[560px]:flex-col max-[560px]:px-6 max-[560px]:pt-8 max-[560px]:pb-5">
          <div>
            <p className="mb-2 font-display text-[0.8rem] font-medium tracking-[0.01em] text-md-primary">Your workspace</p>
            <h1 id="page-title" className="mb-2 font-display text-[clamp(2rem,5vw,2.75rem)] font-normal leading-[1.15] tracking-[-0.01em] text-md-on-surface">Today</h1>
            <p className="mb-0 max-w-[32ch] text-[0.95rem] text-md-on-surface-variant">Bring focus to the work that matters most.</p>
          </div>
          <p className="mt-1 mb-0 flex-none whitespace-nowrap rounded-full bg-md-primary-container px-4 py-1.5 font-display text-[0.8rem] font-medium text-md-primary-hover max-[560px]:mt-4" aria-live="polite">
            {todos.length} {todos.length === 1 ? "task" : "tasks"}
          </p>
        </header>

        <form className="px-10 pb-7 max-[560px]:px-6 max-[560px]:pb-5" onSubmit={handleSubmit}>
          <label className="sr-only" htmlFor="todo-title">Add a task</label>
          <div className="flex items-center gap-2.5 rounded-[28px] border border-md-outline bg-md-surface py-1.5 pr-2 pl-[22px] transition-[box-shadow,border-color] duration-200 focus-within:border-transparent focus-within:shadow-md-elevation-2">
            <input
              className="min-w-0 flex-1 border-none bg-transparent py-3 text-base text-md-on-surface outline-none placeholder:text-md-on-surface-variant disabled:cursor-wait disabled:opacity-60"
              id="todo-title"
              name="title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="What needs your attention?"
              maxLength={140}
              autoComplete="off"
              disabled={!isReady}
            />
            <button className="flex-none rounded-full border-none bg-md-primary px-[22px] py-2.5 font-display text-[0.875rem] font-medium text-white transition-[background,box-shadow] duration-200 hover:bg-md-primary-hover hover:shadow-md-elevation-1 focus-visible:outline-2 focus-visible:outline-md-primary focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:bg-md-surface-variant disabled:text-md-on-surface-variant" type="submit" disabled={!isReady || !title.trim()}>
              Add task
            </button>
          </div>
        </form>

        <section className="px-10 pt-1 pb-10 max-[560px]:px-6 max-[560px]:pb-8" aria-labelledby="list-title">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2 id="list-title" className="mb-0 font-display text-[0.75rem] font-medium uppercase tracking-[0.08em] text-md-on-surface-variant">My tasks</h2>
            <span className="text-[0.8rem] text-md-on-surface-variant">{isReady ? "Synced to this device" : "Loading"}</span>
          </div>

          {!isReady ? (
            <p className="mb-0 py-8 text-center text-[0.95rem] text-md-on-surface-variant">Loading your tasks...</p>
          ) : todos.length === 0 ? (
            <p className="mb-0 py-8 text-center text-[0.95rem] text-md-on-surface-variant">Nothing on your plate yet. Add a task to get moving.</p>
          ) : (
            <ol className="m-0 flex list-none flex-col gap-1 p-0">
              {todos.map((todo, index) => (
                <li className="flex items-center gap-4 rounded-2xl px-4 py-3.5 transition-colors duration-200 hover:bg-md-surface-variant" key={todo.id}>
                  <span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-md-primary-container font-display text-[0.7rem] font-medium text-md-primary-hover">{String(index + 1).padStart(2, "0")}</span>
                  <span className="flex-1 text-base text-md-on-surface">{todo.title}</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </section>
    </main>
  );
}