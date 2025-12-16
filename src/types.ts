/**
 * Configuration options for OdooClient.
 */
export interface ConfigOptions {
  url: string;
  db: string;
  login: string;
  password: string;
  options?: {
    /**
     * Enable debug logging (console.debug all requests and responses)
     */
    debug?: boolean;
    timeoutMs?: number;
    /**
     * Custom HTTP/HTTPS agent (Node.js only).
     * Use to configure keep-alive, proxy, or TLS options.
     * Not supported in browsers or React Native/Expo Go environments.
     */
    agent?: any; // HttpAgent | HttpsAgent (Node.js only, avoid direct dependency on 'http'/'https' modules)
  };
}

export type OdooVersionInfo = {
  server_version: string;
  server_version_info: [number, number, number, string, number];
  server_serie: string;
  protocol_version: number;
};
