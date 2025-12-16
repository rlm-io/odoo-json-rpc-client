import axios, { AxiosInstance } from 'axios';
import { ConfigOptions, OdooVersionInfo } from './types';
import { InvalidJsonRpcVersionError, MismatchedRequestIdError, OdooError } from './errors';

export class OdooClient {
  private config: ConfigOptions;
  private axiosClient: AxiosInstance;
  private uid: number | false = false;

  private static reqIdCounter: number = 1;

  constructor(config: ConfigOptions) {
    // Remove trailing slashes from URL
    this.config = { ...config, url: config.url.replace(/\/+$/, '') };
    this.axiosClient = this.createAxiosClient();
  }

  /**
   * Returns a unique request id for JSON-RPC calls.
   * You can use this reqId to identify and match your requests and responses.
   */
  public static getNextReqId(): number {
    return OdooClient.reqIdCounter++;
  }

  /**
   * Retrieves the Odoo server version information.
   *
   * @param {number} [reqId] - (Optional, advanced) Custom request ID for debugging/tracing JSON-RPC. Usually not needed.
   * @returns {Promise<OdooVersionInfo>} A promise that resolves to the Odoo server version info.
   * @throws {Error} Throws if the request fails or the server returns an error.
   *
   * @see https://www.odoo.com/documentation/19.0/developer/reference/external_rpc_api.html#logging-in
   *
   * @example
   * const version = await client.version();
   * console.log(version.server_version);
   */
  public async version(reqId?: number): Promise<OdooVersionInfo> {
    const params = {
      service: 'common',
      method: 'version',
      args: [],
    };
    return await this.request<OdooVersionInfo>(params, reqId);
  }

  /**
   * Authenticates the user and retrieves the user id (uid) from Odoo.
   *
   * @param {number} [reqId] - (Optional, advanced) Custom request ID for debugging/tracing JSON-RPC. Usually not needed.
   * @returns {Promise<number | false>} The authenticated user's id, or false if authentication fails.
   * @throws {Error} Throws if the request fails or the server returns an error.
   *
   * @see https://www.odoo.com/documentation/19.0/developer/reference/external_rpc_api.html#logging-in
   *
   * @example
   * const uid = await client.authenticate();
   * if (uid) { console.log('Authenticated as user', uid); }
   */
  public async authenticate(reqId?: number): Promise<number | false> {
    const params = {
      service: 'common',
      method: 'authenticate',
      args: [this.config.db, this.config.login, this.config.password, {}],
    };
    this.uid = await this.request<number | false>(params, reqId);
    return this.uid;
  }

  /**
   * Executes an Odoo `execute_kw` RPC call on the specified model and method.
   *
   * This method sends a JSON-RPC 2.0 request to the Odoo server using the current user's credentials.
   * It allows you to call any Odoo model method (such as "search", "read", "create", etc.) with the given arguments and keyword arguments.
   *
   * The method is **generic**: you can specify the expected type of the result using the generic parameter `<T>`.
   * If you do not specify a type, the result will default to `any`.
   *
   * @template T - The expected type of the result returned by the Odoo RPC call. Defaults to `any` if not specified.
   * @param {string} model - The name of the Odoo model (e.g. "res.partner").
   * @param {string} method - The method to call on the model (e.g. "search_read", "create").
   * @param {any[]} args - An array of positional arguments for the method.
   * @param {Record<string, any>} [kwargs] - (Optional) An object of keyword arguments for the method.
   * @param {number} [reqId] - (Optional, advanced) Custom request ID for debugging/tracing JSON-RPC. Usually not needed.
   * @returns {Promise<T>} The result of the Odoo RPC call, typed as `T` if specified.
   * @throws {Error} if user is not authenticated, or the Odoo server returns an error, or the request fails.
   *
   * @see https://www.odoo.com/documentation/19.0/developer/reference/external_rpc_api.html#calling-methods
   *
   * @example
   * // partners is an array of partner objects, with type safety
   * const partners = await client.executeKw<{ id: number; name: string }[]>(
   *   "res.partner",
   *   "search_read",
   *   [["is_company", "=", true]],
   *   { fields: ["id", "name"] }
   * );
   */
  public async executeKw<T = any>(
    model: string,
    method: string,
    args: any[],
    kwargs?: Record<string, any>,
    reqId?: number
  ): Promise<T> {
    if (!this.isAuthenticated()) {
      await this.authenticate();
    }
    const params = {
      service: 'object',
      method: 'execute_kw',
      args: [this.config.db, this.uid, this.config.password, model, method, args, kwargs || {}],
    };
    return await this.request<T>(params, reqId);
  }

  /**
   * Performs a `search` operation on the specified Odoo model.
   *
   * @param {string} model - The name of the Odoo model (e.g. "res.partner").
   * @param {any[]} domain - The search domain (array of conditions, e.g. `[["is_company", "=", true]]`).
   * @param {Record<string, any>} [kwargs] - Optional additional keyword arguments (e.g. `{ limit: 10, offset: 0, order: "name asc" }`).
   * @param {number} [reqId] - (Optional, advanced) Custom request ID for debugging/tracing JSON-RPC. Usually not needed.
   * @returns {Promise<number[]>} An array of record ids matching the domain.
   * @throws {Error} Throws if the operation fails.
   *
   * @see https://www.odoo.com/documentation/19.0/developer/reference/external_rpc_api.html#list-records
   *
   * @example
   * const ids = await client.search("res.partner", [["is_company", "=", true]]);
   */
  public async search(
    model: string,
    domain: any[],
    kwargs?: Record<string, any>,
    reqId?: number
  ): Promise<number[]> {
    return await this.executeKw<number[]>(model, 'search', [domain], kwargs, reqId);
  }

  /**
   * Performs a `search_count` operation on the specified Odoo model.
   *
   * @param {string} model - The name of the Odoo model.
   * @param {any[]} domain - The search domain (array of conditions).
   * @param {number} [reqId] - (Optional, advanced) Custom request ID for debugging/tracing JSON-RPC. Usually not needed.
   * @returns {Promise<number>} The number of records matching the domain.
   * @throws {Error} Throws if the operation fails.
   *
   * @see https://www.odoo.com/documentation/19.0/developer/reference/external_rpc_api.html#count-records
   *
   * @example
   * const count = await client.searchCount("res.partner", [["is_company", "=", true]]);
   */
  public async searchCount(model: string, domain: any[], reqId?: number): Promise<number> {
    return await this.executeKw<number>(model, 'search_count', [domain], undefined, reqId);
  }

  /**
   * Reads records from the specified Odoo model by ids.
   *
   * @template T - The expected type of the returned records.
   * @param {string} model - The name of the Odoo model.
   * @param {number[]} ids - Array of record ids to read.
   * @param {string[]} [fields] - Optional list of fields to read for each record.
   * @param {number} [reqId] - (Optional, advanced) Custom request ID for debugging/tracing JSON-RPC. Usually not needed.
   * @returns {Promise<T[]>} An array of record objects.
   * @throws {Error} Throws if the operation fails.
   *
   * @see https://www.odoo.com/documentation/19.0/developer/reference/external_rpc_api.html#read-records
   *
   * @example
   * const partners = await client.read<{ id: number; name: string }>("res.partner", [1, 2], ["id", "name"]);
   */
  public async read<T extends Record<string, any> = Record<string, any>>(
    model: string,
    ids: number[],
    fields?: string[],
    reqId?: number
  ): Promise<T[]> {
    const kwargs = fields ? { fields } : {};
    return await this.executeKw<T[]>(model, 'read', [ids], kwargs, reqId);
  }

  /**
   * Retrieves field definitions for the specified Odoo model.
   *
   * @template T - The expected type of the returned field definitions.
   * @param {string} model - The name of the Odoo model.
   * @param {string[]} [attributes] - Optional list of field attributes to retrieve.
   * @param {number} [reqId] - (Optional, advanced) Custom request ID for debugging/tracing JSON-RPC. Usually not needed.
   * @returns {Promise<T>} An object mapping field names to their definitions.
   * @throws {Error} Throws if the operation fails.
   *
   * @see https://www.odoo.com/documentation/19.0/developer/reference/external_rpc_api.html#list-record-fields
   *
   * @example
   * const fields = await client.fieldsGet("res.partner", ["string", "type"]);
   */
  public async fieldsGet<T = any>(
    model: string,
    attributes?: string[],
    reqId?: number
  ): Promise<T> {
    const kwargs = attributes ? { attributes } : {};
    return await this.executeKw<T>(model, 'fields_get', [], kwargs, reqId);
  }

  /**
   * Performs a `search_read` operation on the specified Odoo model.
   *
   * This method combines a search and a read in a single call, returning the records that match the given domain and their fields.
   *
   * @see https://www.odoo.com/documentation/19.0/developer/reference/external_rpc_api.html#search-and-read
   *
   * @template T - The expected type of the returned records.
   * @param {string} model - The name of the Odoo model (e.g. "res.partner").
   * @param {any[]} domain - The search domain (array of conditions, e.g. `[["is_company", "=", true]]`).
   * @param {string[]} [fields] - Optional list of fields to read for each record (e.g. `["id", "name"]`). If not provided, all fields are returned.
   * @param {Record<string, any>} [kwargs] - Optional additional keyword arguments (e.g. `{ limit: 10, offset: 0, order: "name asc" }`).
   * @param {number} [reqId] - (Optional, advanced) Custom request ID for debugging/tracing JSON-RPC. Usually not needed.
   * @returns {Promise<T[]>} An array of record objects matching the domain.
   * @throws {Error} Throws if the operation fails.
   *
   * @see https://www.odoo.com/documentation/19.0/developer/reference/external_rpc_api.html#search-and-read
   *
   * @example
   * const partners = await client.searchRead(
   *   "res.partner",
   *   [["is_company", "=", true]],
   *   ["id", "name", "email"],
   *   { limit: 5 }
   * );
   */
  public async searchRead<T = any>(
    model: string,
    domain: any[],
    fields?: string[],
    kwargs?: Record<string, any>,
    reqId?: number
  ): Promise<T[]> {
    const options: Record<string, any> = { ...(kwargs || {}) };
    if (fields) options.fields = fields;
    return await this.executeKw<T[]>(model, 'search_read', [domain], options, reqId);
  }

  /**
   * Creates a new record in the specified Odoo model.
   *
   * @param {string} model - The name of the Odoo model.
   * @param {Record<string, any>} values - The values for the new record.
   * @param {number} [reqId] - (Optional, advanced) Custom request ID for debugging/tracing JSON-RPC. Usually not needed.
   * @returns {Promise<number>} The id of the newly created record.
   * @throws {Error} Throws if the operation fails.
   *
   * @see https://www.odoo.com/documentation/19.0/developer/reference/external_rpc_api.html#create-records
   *
   * @example
   * const id = await client.create("res.partner", { name: "New Partner" });
   */
  public async create(model: string, values: Record<string, any>, reqId?: number): Promise<number> {
    return await this.executeKw<number>(model, 'create', [values], undefined, reqId);
  }

  /**
   * Updates records in the specified Odoo model.
   *
   * @param {string} model - The name of the Odoo model.
   * @param {number[]} ids - Array of record ids to update.
   * @param {Record<string, any>} values - The values to update for the records.
   * @param {number} [reqId] - (Optional, advanced) Custom request ID for debugging/tracing JSON-RPC. Usually not needed.
   * @returns {Promise<true>} True if the update was successful.
   * @throws {Error} Throws if the operation fails.
   *
   * @see https://www.odoo.com/documentation/19.0/developer/reference/external_rpc_api.html#update-records
   *
   * @example
   * await client.write("res.partner", [1, 2], { name: "Updated Name" });
   */
  public async write(
    model: string,
    ids: number[],
    values: Record<string, any>,
    reqId?: number
  ): Promise<true> {
    return await this.executeKw<true>(model, 'write', [ids, values], undefined, reqId);
  }

  /**
   * Deletes records from the specified Odoo model.
   *
   * @param {string} model - The name of the Odoo model.
   * @param {number[]} ids - Array of record ids to delete.
   * @param {number} [reqId] - (Optional, advanced) Custom request ID for debugging/tracing JSON-RPC. Usually not needed.
   * @returns {Promise<true>} True if the deletion was successful.
   * @throws {Error} Throws if the operation fails.
   *
   * @see https://www.odoo.com/documentation/19.0/developer/reference/external_rpc_api.html#delete-records
   *
   * @example
   * await client.unlink("res.partner", [1, 2]);
   */
  public async unlink(model: string, ids: number[], reqId?: number): Promise<true> {
    return await this.executeKw<true>(model, 'unlink', [ids], undefined, reqId);
  }

  public getUid(): number | false {
    return this.uid;
  }

  public isAuthenticated(): boolean {
    return this.uid !== false;
  }

  private createAxiosClient(): AxiosInstance {
    const client = axios.create({
      baseURL: `${this.config.url}/jsonrpc`,
      timeout: this.config.options?.timeoutMs || 3000,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
    });

    if (this.config.options?.debug) {
      client.interceptors.request.use((request) => {
        console.debug('[Axios][Request][Data]', JSON.stringify(request.data, null, 2));
        return request;
      });
      client.interceptors.response.use((response) => {
        console.debug('[Axios][Response][Data]', JSON.stringify(response.data, null, 2));
        return response;
      });
    }

    if (this.config.options?.agent) {
      // Set custom HTTP/HTTPS agent (Node.js only)
      // Note: Not supported in browsers or React Native/Expo Go environments
      if (this.config.url.startsWith('https'))
        client.defaults.httpsAgent = this.config.options.agent;
      else client.defaults.httpAgent = this.config.options.agent;
    }

    return client;
  }

  private async request<T = any>(params: any, id?: number): Promise<T> {
    const requestId = id ?? OdooClient.reqIdCounter++;

    const body = {
      jsonrpc: '2.0',
      method: 'call',
      params: params,
      id: requestId,
    };

    const response = await this.axiosClient.post('', body);

    if (!response || response.data === undefined) {
      throw new Error('External RPC API error');
    }

    if (response.data.jsonrpc !== '2.0') {
      throw new InvalidJsonRpcVersionError(response.data.jsonrpc);
    }

    if (response.data.id !== requestId) {
      throw new MismatchedRequestIdError(requestId, response.data.id);
    }

    if ('error' in response.data) {
      throw new OdooError(
        response.data.error.code,
        response.data.error.message,
        response.data.error.data
      );
    }

    return response.data.result as T;
  }
}
