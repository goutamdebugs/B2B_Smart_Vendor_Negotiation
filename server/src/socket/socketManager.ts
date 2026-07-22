// src/socket/SocketManager.ts
import { Server as SocketIOServer, Socket } from "socket.io";
import { Server as HttpServer } from "http";
import { verifyAccessToken } from "../utils/jwt";
import { eventEmitter, EVENTS } from "../utils/eventEmitter"; 
import { QuoteService } from "../services/quote/QuoteService";

let io: SocketIOServer;

export const initSocket = (server: HttpServer) => {
const ALLOWED_ORIGINS = [
  "http://localhost:5173", 
  "http://localhost:3000",
  process.env.CLIENT_URL,
].filter(Boolean) as string[];

io = new SocketIOServer(server, {
  cors: {
    origin: ALLOWED_ORIGINS, 
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  },
});

  io.use((socket, next) => {
    try {
      
      let token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.split(" ")[1];

      if (!token) {
        console.log("[Socket Auth] No token provided!");
        return next(new Error("Authentication error: No token provided"));
      }
      if (token.startsWith("Bearer ")) {
        token = token.split(" ")[1];
      }

      console.log("[Socket Auth] Cleaned Token:", token); 
      const decoded = verifyAccessToken(token as string);
      (socket as any).user = decoded; 
      next();
    } catch (error) {
      console.log("[Socket Auth] Token verification failed:", error);
      return next(new Error("Authentication error: Invalid or expired token"));
    }
  });

  // 4. Handle Client Connections
  io.on("connection", (socket: Socket) => {
    const user = (socket as any).user;
    console.log(`[Socket] User connected: ${user.userType}:${user.id} (Socket ID: ${socket.id})`);

    // --- A. Join Personal Room ---
    const personalRoom = `${user.userType}:${user.id}`;
    socket.join(personalRoom);
    console.log(`[Socket] Joined personal room: ${personalRoom}`);

    // --- B. Join Negotiation Chat Room ---
    socket.on("joinNegotiationRoom", (data: { quoteId: number }) => {
      const chatRoom = `negotiation:quote:${data.quoteId}`;
      socket.join(chatRoom);
      console.log(`[Socket] ${user.userType}:${user.id} joined chat room: ${chatRoom}`);
    });

//     socket.on("joinNegotiationRoom", async (data: { quoteId: number }) => {
//     const quoteService = new QuoteService();
//     const user = (socket as any).user;
    
//     const quote = await quoteService.getQuoteForSocketAuth(data.quoteId);

//     if (!quote) {
//       return socket.emit("error", "Quote not found!");
//     }

//     const isAuthorizedVendor = user.userType === "VENDOR" && quote.vendorId === user.id;
//     const isAuthorizedBuyer = user.userType === "BUYER" && quote.purchaseRequest?.buyerId === user.id;

//     if (isAuthorizedBuyer || isAuthorizedVendor) {
//       const chatRoom = `negotiation:quote:${data.quoteId}`;
//       socket.join(chatRoom);
//       console.log(`[Socket] ${user.userType}:${user.id} joined room: ${chatRoom}`);
//     } else {
//       socket.emit("error", { message: "Unauthorized access!" });
//     }
// });

    // --- C. Leave Negotiation Chat Room ---
    socket.on("leaveNegotiationRoom", (data: { quoteId: number }) => {
      const chatRoom = `negotiation:quote:${data.quoteId}`;
      socket.leave(chatRoom);
      console.log(`[Socket] ${user.userType}:${user.id} left chat room: ${chatRoom}`);
    });

    socket.on("disconnect", () => {
      console.log(`[Socket] User disconnected: ${user.userType}:${user.id}`);
    });
  });

  // 5. Initialize the Event Bridge
  setupEventBridge();
};

const setupEventBridge = () => {
  if (!io) return;

  
  eventEmitter.on(EVENTS.PURCHASE_REQUEST_CREATED, (data: { purchaseRequestId: number; vendorIds: number[] }) => {
    data.vendorIds.forEach((vendorId) => {
      const vendorRoom = `vendor:${vendorId}`;
      io.to(vendorRoom).emit("newNotification", {
        type: EVENTS.PURCHASE_REQUEST_CREATED,
        purchaseRequestId: data.purchaseRequestId,
        message: "A new purchase request matching your categories has been posted.",
      });
    });
  });

  
  eventEmitter.on(EVENTS.QUOTE_SELECTED, (data: { quoteId: number; vendorId: number; buyerId: number }) => {
    // Notify the vendor
    io.to(`vendor:${data.vendorId}`).emit("newNotification", {
      type: EVENTS.QUOTE_SELECTED,
      quoteId: data.quoteId,
      message: "Your quote was selected! A negotiation room has been opened.",
    });

    // Notify the buyer
    io.to(`buyer:${data.buyerId}`).emit("newNotification", {
      type: EVENTS.QUOTE_SELECTED,
      quoteId: data.quoteId,
      message: "Quote selected successfully. You can now start negotiating.",
    });
  });

  
  eventEmitter.on(EVENTS.NEGOTIATION_MESSAGE_SENT, (data: { quoteId: number; message: any }) => {
    const chatRoom = `negotiation:quote:${data.quoteId}`;
    io.to(chatRoom).emit("newMessage", data.message);
  });
};

export const getIo = () => {
  if (!io) throw new Error("Socket.io not initialized");
  return io;
};