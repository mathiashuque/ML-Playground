import { interpolate } from "./format";

type MessageNode = string | number | boolean | MessageNode[] | MessageTree;
export type MessageTree = { [key: string]: MessageNode };

export type MessageValues = Record<string, string | number>;

export interface Translator {
  (key: string, values?: MessageValues): string;
  raw(key: string): unknown;
  has(key: string): boolean;
}

function lookup(messages: MessageTree, path: string): unknown {
  return path
    .split(".")
    .reduce<unknown>(
      (node, part) =>
        typeof node === "object" && node !== null
          ? (node as Record<string, unknown>)[part]
          : undefined,
      messages,
    );
}

/** Missing keys throw, so a typo or an untranslated message never reaches the page unnoticed. */
export function createTranslator(messages: MessageTree, namespace?: string): Translator {
  const fullKey = (key: string) => (namespace ? `${namespace}.${key}` : key);

  function raw(key: string): unknown {
    const value = lookup(messages, fullKey(key));
    if (value === undefined) throw new Error(`Missing message "${fullKey(key)}"`);
    return value;
  }

  function translate(key: string, values: MessageValues = {}): string {
    const message = raw(key);
    if (typeof message !== "string") {
      throw new Error(`Message "${fullKey(key)}" is not text`);
    }
    return interpolate(
      message,
      Object.fromEntries(Object.entries(values).map(([name, value]) => [name, String(value)])),
    );
  }

  return Object.assign(translate, {
    raw,
    has: (key: string) => lookup(messages, fullKey(key)) !== undefined,
  });
}
