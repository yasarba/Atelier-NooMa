// react 19 moves this into <head>, so a page can render it anywhere
export function PageTitle({ name }: { name?: string }) {
  return <title>{name ? `${name} · Atelier NooMaa` : 'Atelier NooMaa'}</title>
}
