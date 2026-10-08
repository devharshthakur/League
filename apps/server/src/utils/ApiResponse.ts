export class ApiResponse<T = null> {
  statusCode: number;
  message: string;
  data: null;
  success: boolean;

  constructor(statusCode: number, message = `success`, data: null) {
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
    this.success = statusCode < 400;
  }
}
