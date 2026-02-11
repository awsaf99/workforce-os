export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

export const handleError = (err: any, res: any) => {
  const { statusCode = 500, message } = err;
  
  res.status(statusCode).json({
    status: "error",
    statusCode,
    message: statusCode === 500 ? "Internal Server Error" : message,
  });
};
