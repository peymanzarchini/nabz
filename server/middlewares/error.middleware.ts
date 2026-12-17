/* eslint-disable @typescript-eslint/no-unused-vars */
import { Request, Response, NextFunction } from "express";
import {
  ValidationError,
  UniqueConstraintError,
  ForeignKeyConstraintError,
  DatabaseError,
} from "@sequelize/core";

import { HttpError } from "@/utils/httpError.js";
import { logger } from "@/config/logger.js";

interface ErrorDetails {
  statusCode: number;
  message: string;
}

interface ExpressError extends Error {
  statusCode?: number;
  status?: number;
  type?: string;
}

function normalizeError(err: unknown): ErrorDetails {
  // Custom HTTP Errors
  if (err instanceof HttpError) {
    return {
      statusCode: err.statusCode,
      message: err.message,
    };
  }

  // Sequelize Unique Constraint
  if (err instanceof UniqueConstraintError) {
    return {
      statusCode: 409,
      message: err.errors.map((e) => e.message).join(" | "),
    };
  }

  // Sequelize Foreign Key
  if (err instanceof ForeignKeyConstraintError) {
    return {
      statusCode: 400,
      message: "آیدی ارجاع داده شده نامعتبر است یا وجود ندارد.",
    };
  }

  // Sequelize Validation
  if (err instanceof ValidationError) {
    return {
      statusCode: 400,
      message: err.errors.map((e) => e.message).join(" | "),
    };
  }

  // Sequelize Database
  if (err instanceof DatabaseError) {
    return {
      statusCode: 500,
      message: "خطایی در ارتباط با دیتابیس رخ داده است.",
    };
  }

  // Express JSON Parsing Error
  if (typeof err === "object" && err !== null) {
    const error = err as ExpressError;

    if (error.type === "entity.parse.failed") {
      return {
        statusCode: 400,
        message: "فرمت JSON در بدنه درخواست نامعتبر است.",
      };
    }
  }

  // Unknown Errors
  return {
    statusCode: 500,
    message: "خطای داخلی سرور",
  };
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  logger.error("Error caught by handler", err);

  const { statusCode, message } = normalizeError(err);

  if (typeof res.fail === "function") {
    res.fail(message, null, statusCode);
    return;
  }

  res.status(statusCode).json({
    success: false,
    message,
    body: null,
    status: statusCode,
  });
}
