import type { CapacitorConfig } from '@capacitor/cli';

// Escrito à mão: a CLI do Capacitor 9 pede Node 24 (o `cap init` gera só isto). Para `cap add`/`cap sync`, use Node 24.
const config: CapacitorConfig = {
  appId: 'com.concital.app',
  appName: 'Concital',
  webDir: 'dist/app/browser',
};

export default config;
