// src/utils/logger.ts
import { createLogger, format, transports } from 'winston';
import path from 'path';
import fs from 'fs';

const logDir = 'logs';
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir);
}

const logger = createLogger({
  level: 'info',
  
  defaultMeta: { 
    service: 'vendor-service', 
    environment: process.env.NODE_ENV || 'development' 
  },
  format: format.combine(
    format.timestamp(),
    format.printf((info) => {
      return JSON.stringify(info, null, 2); 
    })
  ),
  transports: [
    new transports.File({ filename: path.join(logDir, 'error.log'), level: 'error' }),
    new transports.File({ filename: path.join(logDir, 'combined.log') }),
  ],
});


if (process.env.NODE_ENV !== 'production') {
  logger.add(new transports.Console({
    format: format.combine(
      format.colorize(),
      format.printf((info) => {
        const { timestamp, level, message, service, environment, ...meta } = info;
        
        return `${timestamp} [${level}]: ${message}\n${JSON.stringify(meta, null, 2)}`;
      })
    )
  }));
}

export default logger;