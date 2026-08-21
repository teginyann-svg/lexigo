/// <reference types="vite/client" />

declare const __APP_VERSION__: string;

interface ImportMetaEnv {
  /** `1` / `true` : build « jeu seul » (pas d’écran listes / édition). */
  readonly VITE_GAME_ONLY?: string;
  /** `1` / `true` : forcer `HashRouter` en dev ou prod (sinon : hash en **prod** par défaut). */
  readonly VITE_USE_HASH_ROUTER?: string;
  /** `1` / `true` : **BrowserRouter** en prod (URLs `/play/…`) — pour hébergeurs avec réécriture SPA. */
  readonly VITE_USE_HISTORY_ROUTER?: string;
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_STRIPE_PUBLISHABLE_KEY?: string;
}

