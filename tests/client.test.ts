import { OdooClient } from '../src/client';
import axios from 'axios';

jest.mock('axios');

const mockPost = jest.fn();
const mockRequestInterceptor = jest.fn();
const mockResponseInterceptor = jest.fn();

(axios.create as jest.Mock).mockImplementation(() => ({
  post: mockPost,
  interceptors: {
    request: { use: mockRequestInterceptor },
    response: { use: mockResponseInterceptor },
  },
  defaults: {},
}));

describe('OdooClient', () => {
  let client: OdooClient;
  const config = {
    url: 'http://localhost:8069/',
    db: 'test',
    login: 'user',
    password: 'pass',
  };

  beforeEach(() => {
    // Reset static counter
    (OdooClient as any).reqIdCounter = 1;
    client = new OdooClient(config);
    mockPost.mockReset();
    mockRequestInterceptor.mockReset();
    mockResponseInterceptor.mockReset();
  });

  describe('constructor', () => {
    it('should initialize with config and remove trailing slashes from URL', () => {
      expect((client as any).config.url).toBe('http://localhost:8069');
      expect((client as any).axiosClient).toBeDefined();
    });

    it('should create axios client with correct baseURL and timeout', () => {
      expect(axios.create).toHaveBeenCalledWith(
        expect.objectContaining({
          baseURL: 'http://localhost:8069/jsonrpc',
          timeout: 3000,
        })
      );
    });

    it('should use custom timeout when provided', () => {
      new OdooClient({
        ...config,
        options: { timeoutMs: 5000 },
      });
      expect(axios.create).toHaveBeenCalledWith(
        expect.objectContaining({
          timeout: 5000,
        })
      );
    });

    it('should add debug interceptors when debug is true', () => {
      const consoleDebugSpy = jest.spyOn(console, 'debug').mockImplementation();

      new OdooClient({
        ...config,
        options: { debug: true },
      });

      expect(mockRequestInterceptor).toHaveBeenCalled();
      expect(mockResponseInterceptor).toHaveBeenCalled();

      // Get the interceptor callbacks
      const requestInterceptor = mockRequestInterceptor.mock.calls[0][0];
      const responseInterceptor = mockResponseInterceptor.mock.calls[0][0];

      // Test request interceptor
      const mockRequest = { data: { test: 'request' } };
      requestInterceptor(mockRequest);
      expect(consoleDebugSpy).toHaveBeenCalledWith(
        '[Axios][Request][Data]',
        JSON.stringify(mockRequest.data, null, 2)
      );

      // Test response interceptor
      const mockResponse = { data: { test: 'response' } };
      responseInterceptor(mockResponse);
      expect(consoleDebugSpy).toHaveBeenCalledWith(
        '[Axios][Response][Data]',
        JSON.stringify(mockResponse.data, null, 2)
      );

      consoleDebugSpy.mockRestore();
    });

    it('should not add debug interceptors when debug is false', () => {
      new OdooClient({
        ...config,
        options: { debug: false },
      });
      // Interceptors called during creation (2 for previous test + 0 for this)
      expect(mockRequestInterceptor).toHaveBeenCalledTimes(0);
      expect(mockResponseInterceptor).toHaveBeenCalledTimes(0);
    });

    it('should set custom agent when provided', () => {
      const mockAgent = { custom: 'agent' };
      const clientWithAgent = new OdooClient({
        ...config,
        url: 'https://localhost',
        options: { agent: mockAgent },
      });
      const axiosClient = (clientWithAgent as any).axiosClient;
      expect(axiosClient.defaults.httpsAgent).toBe(mockAgent);
    });

    it('should set httpAgent for http URLs', () => {
      const mockAgent = { custom: 'agent' };
      const clientWithAgent = new OdooClient({
        ...config,
        url: 'http://localhost',
        options: { agent: mockAgent },
      });
      const axiosClient = (clientWithAgent as any).axiosClient;
      expect(axiosClient.defaults.httpAgent).toBe(mockAgent);
    });
  });

  describe('getNextReqId', () => {
    it('should return incrementing request IDs', () => {
      const id1 = OdooClient.getNextReqId();
      const id2 = OdooClient.getNextReqId();
      const id3 = OdooClient.getNextReqId();
      expect(id2).toBe(id1 + 1);
      expect(id3).toBe(id2 + 1);
    });
  });

  describe('version', () => {
    it('should return server version info', async () => {
      const mockVersion = {
        server_version: '16.0',
        server_version_info: [16, 0, 0, 'final', 0],
        server_serie: '16.0',
        protocol_version: 1,
      };
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: mockVersion },
      });
      const result = await client.version();
      expect(result).toEqual(mockVersion);
    });

    it('should use custom reqId when provided', async () => {
      mockPost.mockResolvedValue({
        data: {
          jsonrpc: '2.0',
          id: 999,
          result: { server_version: '16.0' },
        },
      });
      await client.version(999);
      expect(mockPost).toHaveBeenCalledWith('', expect.objectContaining({ id: 999 }));
    });
  });

  describe('authenticate', () => {
    it('should authenticate and set uid on success', async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: 42 },
      });
      const uid = await client.authenticate();
      expect(uid).toBe(42);
      expect(client.getUid()).toBe(42);
      expect(client.isAuthenticated()).toBe(true);
    });

    it('should return false on failed authentication', async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: false },
      });
      const uid = await client.authenticate();
      expect(uid).toBe(false);
      expect(client.isAuthenticated()).toBe(false);
    });

    it('should use custom reqId when provided', async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 888, result: 1 },
      });
      await client.authenticate(888);
      expect(mockPost).toHaveBeenCalledWith('', expect.objectContaining({ id: 888 }));
    });
  });

  describe('executeKw', () => {
    beforeEach(async () => {
      // Authenticate first
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: 1 },
      });
      await client.authenticate();
      mockPost.mockReset();
      // Reset counter after authentication
      (OdooClient as any).reqIdCounter = 1;
    });

    it('should call execute_kw with correct parameters', async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: [1, 2, 3] },
      });
      const result = await client.executeKw('res.partner', 'search', [[]], { limit: 10 });
      expect(result).toEqual([1, 2, 3]);
      expect(mockPost).toHaveBeenCalledWith(
        '',
        expect.objectContaining({
          params: expect.objectContaining({
            service: 'object',
            method: 'execute_kw',
            args: expect.arrayContaining([
              'test',
              1,
              'pass',
              'res.partner',
              'search',
              [[]],
              { limit: 10 },
            ]),
          }),
        })
      );
    });

    it('should auto-authenticate if not authenticated', async () => {
      const unauthClient = new OdooClient(config);
      mockPost
        .mockResolvedValueOnce({
          data: { jsonrpc: '2.0', id: 1, result: 5 },
        })
        .mockResolvedValueOnce({
          data: { jsonrpc: '2.0', id: 2, result: [1, 2] },
        });
      await unauthClient.executeKw('res.partner', 'search', [[]]);
      // First call is authenticate, second is executeKw
      expect(mockPost).toHaveBeenCalledTimes(2);
    });
  });

  describe('search', () => {
    beforeEach(async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: 1 },
      });
      await client.authenticate();
      mockPost.mockReset();
      (OdooClient as any).reqIdCounter = 1;
    });

    it('should return array of IDs', async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: [1, 2, 3] },
      });
      const result = await client.search('res.partner', [['is_company', '=', true]]);
      expect(result).toEqual([1, 2, 3]);
    });

    it('should pass kwargs correctly', async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: [1] },
      });
      await client.search('res.partner', [], { limit: 5, offset: 10 });
      expect(mockPost).toHaveBeenCalledWith(
        '',
        expect.objectContaining({
          params: expect.objectContaining({
            args: expect.arrayContaining(['res.partner', 'search', [[]], { limit: 5, offset: 10 }]),
          }),
        })
      );
    });
  });

  describe('searchCount', () => {
    beforeEach(async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: 1 },
      });
      await client.authenticate();
      mockPost.mockReset();
      (OdooClient as any).reqIdCounter = 1;
    });

    it('should return count as number', async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: 42 },
      });
      const result = await client.searchCount('res.partner', []);
      expect(result).toBe(42);
    });
  });

  describe('read', () => {
    beforeEach(async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: 1 },
      });
      await client.authenticate();
      (OdooClient as any).reqIdCounter = 1;
      mockPost.mockReset();
    });

    it('should return array of records', async () => {
      const mockRecords = [
        { id: 1, name: 'Partner A' },
        { id: 2, name: 'Partner B' },
      ];
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: mockRecords },
      });
      const result = await client.read('res.partner', [1, 2], ['id', 'name']);
      expect(result).toEqual(mockRecords);
    });

    it('should handle read without fields parameter', async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: [] },
      });
      await client.read('res.partner', [1]);
      expect(mockPost).toHaveBeenCalledWith(
        '',
        expect.objectContaining({
          params: expect.objectContaining({
            args: expect.arrayContaining(['res.partner', 'read', [[1]], {}]),
          }),
        })
      );
    });
  });

  describe('fieldsGet', () => {
    beforeEach(async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: 1 },
      });
      await client.authenticate();
      mockPost.mockReset();
      (OdooClient as any).reqIdCounter = 1;
    });

    it('should return field definitions', async () => {
      const mockFields = {
        name: { type: 'char', string: 'Name' },
      };
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: mockFields },
      });
      const result = await client.fieldsGet('res.partner');
      expect(result).toEqual(mockFields);
    });

    it('should pass attributes when provided', async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: {} },
      });
      await client.fieldsGet('res.partner', ['string', 'type']);
      expect(mockPost).toHaveBeenCalledWith(
        '',
        expect.objectContaining({
          params: expect.objectContaining({
            args: expect.arrayContaining([
              'res.partner',
              'fields_get',
              [],
              { attributes: ['string', 'type'] },
            ]),
          }),
        })
      );
    });
  });

  describe('searchRead', () => {
    beforeEach(async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: 1 },
      });
      await client.authenticate();
      (OdooClient as any).reqIdCounter = 1;
      mockPost.mockReset();
    });

    it('should return array of records', async () => {
      const mockRecords = [{ id: 1, name: 'Partner' }];
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: mockRecords },
      });
      const result = await client.searchRead('res.partner', [], ['id', 'name']);
      expect(result).toEqual(mockRecords);
    });

    it('should merge fields and kwargs correctly', async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: [] },
      });
      await client.searchRead('res.partner', [], ['name'], { limit: 10, order: 'name' });
      expect(mockPost).toHaveBeenCalledWith(
        '',
        expect.objectContaining({
          params: expect.objectContaining({
            args: expect.arrayContaining([
              'res.partner',
              'search_read',
              [[]],
              { limit: 10, order: 'name', fields: ['name'] },
            ]),
          }),
        })
      );
    });

    it('should work without fields parameter', async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: [] },
      });
      await client.searchRead('res.partner', [], undefined, { limit: 5 });
      expect(mockPost).toHaveBeenCalledWith(
        '',
        expect.objectContaining({
          params: expect.objectContaining({
            args: expect.arrayContaining(['res.partner', 'search_read', [[]], { limit: 5 }]),
          }),
        })
      );
    });
  });

  describe('create', () => {
    beforeEach(async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: 1 },
      });
      await client.authenticate();
      (OdooClient as any).reqIdCounter = 1;
      mockPost.mockReset();
    });

    it('should return new record ID', async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: 123 },
      });
      const result = await client.create('res.partner', { name: 'New Partner' });
      expect(result).toBe(123);
    });
  });

  describe('write', () => {
    beforeEach(async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: 1 },
      });
      await client.authenticate();
      (OdooClient as any).reqIdCounter = 1;
      mockPost.mockReset();
    });

    it('should return true on success', async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: true },
      });
      const result = await client.write('res.partner', [1], { name: 'Updated' });
      expect(result).toBe(true);
    });
  });

  describe('unlink', () => {
    beforeEach(async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: 1 },
      });
      await client.authenticate();
      (OdooClient as any).reqIdCounter = 1;
      mockPost.mockReset();
    });

    it('should return true on success', async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 1, result: true },
      });
      const result = await client.unlink('res.partner', [1, 2]);
      expect(result).toBe(true);
    });
  });

  describe('getUid', () => {
    it('should return current uid', () => {
      (client as any).uid = 99;
      expect(client.getUid()).toBe(99);
    });

    it('should return false if not authenticated', () => {
      expect(client.getUid()).toBe(false);
    });
  });

  describe('isAuthenticated', () => {
    it('should return true if uid is set', () => {
      (client as any).uid = 1;
      expect(client.isAuthenticated()).toBe(true);
    });

    it('should return false if uid is false', () => {
      (client as any).uid = false;
      expect(client.isAuthenticated()).toBe(false);
    });
  });

  describe('error handling', () => {
    it('should throw on missing response', async () => {
      mockPost.mockResolvedValue(undefined);
      await expect(client.version()).rejects.toThrow('External RPC API error');
    });

    it('should throw on missing response.data', async () => {
      mockPost.mockResolvedValue({});
      await expect(client.version()).rejects.toThrow('External RPC API error');
    });

    it('should throw on invalid JSON-RPC version', async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '1.0', id: 1 },
      });
      await expect(client.version()).rejects.toThrow('Invalid JSON-RPC version');
    });

    it('should throw on mismatched response id', async () => {
      mockPost.mockResolvedValue({
        data: { jsonrpc: '2.0', id: 999 },
      });
      await expect(client.version()).rejects.toThrow('Mismatched response id');
    });

    it('should throw OdooError when error in response', async () => {
      mockPost.mockResolvedValue({
        data: {
          jsonrpc: '2.0',
          id: 1,
          error: { code: 100, message: 'Access denied', data: {} },
        },
      });
      await expect(client.version()).rejects.toThrow('Access denied');
    });
  });
});
