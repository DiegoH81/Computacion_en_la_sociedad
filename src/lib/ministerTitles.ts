export const MINISTER_TITLES = ['Pbro.', 'Diác.', 'Mons.'];

const SHORT_TITLES: Record<string, string> = {
  presbitero: 'Pbro.',
  pbro: 'Pbro.',
  diacono: 'Diác.',
  diac: 'Diác.',
  monsenor: 'Mons.',
  mons: 'Mons.',
};

function titleKey(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\./g, '')
    .trim()
    .toLowerCase();
}

/** "Presbítero" → "Pbro."; un cargo que no está en la lista se deja como se escribió. */
export function shortTitle(title: string | null | undefined): string {
  const text = (title ?? '').trim();
  return SHORT_TITLES[titleKey(text)] ?? text;
}
