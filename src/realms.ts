import type { ViewRealm } from './domain/rules';

/** What each realm is called and which missions it holds. */
export const REALMS: Record<ViewRealm, { name: string; holds: string }> = {
  odyssey: { name: 'Odyssey', holds: 'In progress' },
  olympus: { name: 'Olympus', holds: 'Done' },
  underworld: { name: 'Underworld', holds: 'Failed' },
  chaos: { name: 'Chaos', holds: 'Everything' },
};
