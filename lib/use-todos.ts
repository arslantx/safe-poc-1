import { startTransition, useEffect, useState } from "react";

export type Todo = {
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
  return (
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
}

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    try {
      const storedTodos = window.localStorage.getItem(STORAGE_KEY);
      const parsedTodos: unknown = storedTodos ? JSON.parse(storedTodos) : [];

      if (Array.isArray(parsedTodos)) {
        startTransition(() => setTodos(parsedTodos.filter(isTodo)));
      }
    } catch {
      startTransition(() => setTodos([]));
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

  function addTodo(title: string) {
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
  }

  return { addTodo, isReady, todos };
}
