export function pluralize(n: number, forms: { singular: string; plural: string }): string {
  return `${n} ${n === 1 ? forms.singular : forms.plural}`;
}

export function interpolate(template: string, vars: Record<string, string>): string {
  return Object.entries(vars).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, value),
    template,
  );
}
