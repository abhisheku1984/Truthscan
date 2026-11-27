import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'in.truthscan.app',
  appName: 'TruthScan',
  webDir: 'dist',
  server: {
    // In production builds the app talks to the deployed TruthScan API.
    // For local development against a device/emulator, replace with your LAN host, e.g.:
    // url: 'http://192.168.1.10:8080', cleartext: true
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
