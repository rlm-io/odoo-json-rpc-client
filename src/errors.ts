export class InvalidJsonRpcVersionError extends Error {
  receivedVersion: string;

  constructor(receivedVersion: string) {
    super(`Invalid JSON-RPC version: expected "2.0", got ${receivedVersion}`);
    this.name = 'InvalidJsonRpcVersionError';
    this.receivedVersion = receivedVersion;
    Object.setPrototypeOf(this, InvalidJsonRpcVersionError.prototype);
  }
}

export class MismatchedRequestIdError extends Error {
  expectedId: number;
  receivedId: number;

  constructor(expectedId: number, receivedId: number) {
    super(`Mismatched response id: expected ${expectedId}, got ${receivedId}`);
    this.name = 'MismatchedRequestIdError';
    this.expectedId = expectedId;
    this.receivedId = receivedId;
    Object.setPrototypeOf(this, MismatchedRequestIdError.prototype);
  }
}

export class OdooError extends Error {
  public code: number;
  public data?: any;

  constructor(code: number, message: string, data?: any) {
    super(message);
    this.name = 'OdooError';
    this.code = code;
    this.data = data;
    Object.setPrototypeOf(this, OdooError.prototype);
  }
}
