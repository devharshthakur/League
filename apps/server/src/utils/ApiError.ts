export class ApiError extends Error {
  statusCode: number;
  data: any;
  sucesss: boolean;

  constructor(
    statusCode: number,
    message: string,
    error: unknown[] = [],
    stack = "",
  ) {
    super(message);
    this.statusCode = statusCode;
    this.message = message;
    this.data = null;
    this.sucesss = false; // if there is an error then the success should be false

    if (!stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}
