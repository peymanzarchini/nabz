import { Socket, Server as SocketServer } from "socket.io";
import { Server as HttpServer } from "http";
import jwt from "jsonwebtoken";
import { Op } from "@sequelize/core";

import { AuthenticatedJwtPayload } from "@/types/index.js";
import { env } from "@/config/env.js";
import { logger } from "@/config/logger.js";
import { Auth } from "@/modules/auth/model/auth.model.js";
import { Conversation } from "@/modules/marketplace/models/conversation.model.js";

function socketAuthMiddleware(socket: Socket, next: (err?: Error) => void): void {
  try {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.cookie?.split("access_token=")[1]?.split(";")[0];

    if (!token) {
      return next(new Error("توکن دسترسی الزامی است"));
    }

    const decoded = jwt.verify(token, env.jwt.secret) as AuthenticatedJwtPayload;
    socket.data.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    };
    next();
  } catch (error) {
    logger.error("Socket Auth Error:", error);

    if (error instanceof jwt.TokenExpiredError) {
      return next(new Error("توکن شما منقضی شده است. لطفاً دوباره وارد شوید."));
    }
    if (error instanceof jwt.JsonWebTokenError) {
      return next(new Error("توکن نامعتبر است."));
    }

    return next(new Error("احراز هویت سوکت ناموفق بود"));
  }
}

function handleConnection(io: SocketServer, socket: Socket): void {
  const userId = socket.data.user.id;
  logger.info(`🟢 User connected: ${userId}`);

  socket.join(`user:${userId}`);

  Auth.update({ lastSeen: null }, { where: { id: userId } });

  Conversation.findAll({
    where: { [Op.or]: [{ buyerId: userId }, { sellerId: userId }] },
    attributes: ["id"],
  }).then((convs) => {
    convs.forEach((conv) => {
      socket.join(conv.id);
      socket.to(conv.id).emit("user_status", { userId, isOnline: true });
    });
  });

  socket.on("typing", (data: { conversationId: string; userId: string }) => {
    socket.to(data.conversationId).emit("typing", { userId: data.userId });
  });

  socket.on("stop_typing", (data: { conversationId: string }) => {
    socket.to(data.conversationId).emit("stop_typing");
  });

  socket.on("seen", (data: { conversationId: string; userId: string }) => {
    socket
      .to(data.conversationId)
      .emit("seen", { conversationId: data.conversationId, userId: data.userId });
  });

  socket.on("disconnect", () => {
    logger.info(`🔴 User disconnected: ${userId}`);
    const lastSeen = new Date();

    Auth.update({ lastSeen }, { where: { id: userId } });

    Conversation.findAll({
      where: { [Op.or]: [{ buyerId: userId }, { sellerId: userId }] },
      attributes: ["id"],
    }).then((convs) => {
      convs.forEach((conv) => {
        io.to(conv.id).emit("user_status", { userId, isOnline: false, lastSeen });
      });
    });
  });
}

export function setupSocketServer(httpServer: HttpServer): SocketServer {
  const io = new SocketServer(httpServer, {
    cors: {
      origin: env.clientUrl,
      credentials: true,
    },
  });

  io.use(socketAuthMiddleware);
  io.on("connection", (socket: Socket) => handleConnection(io, socket));

  return io;
}
