"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequestLoggerMiddleware = void 0;
exports.createRequestLogger = createRequestLogger;
exports.parseCorsOrigins = parseCorsOrigins;
const common_1 = require("@nestjs/common");
let RequestLoggerMiddleware = class RequestLoggerMiddleware {
    constructor() {
        this.logger = new common_1.Logger('HTTP');
    }
    use(req, res, next) {
        const { method, originalUrl, ip } = req;
        const startTime = Date.now();
        this.logger.log(`${method} ${originalUrl} (来自: ${ip})`);
        res.on('finish', () => {
            const duration = Date.now() - startTime;
            const statusCode = res.statusCode;
            if (statusCode >= 400) {
                this.logger.error(`${method} ${originalUrl} → HTTP ${statusCode} (${duration}ms)`);
            }
            else {
                this.logger.log(`${method} ${originalUrl} → HTTP ${statusCode} (${duration}ms)`);
            }
        });
        next();
    }
};
exports.RequestLoggerMiddleware = RequestLoggerMiddleware;
exports.RequestLoggerMiddleware = RequestLoggerMiddleware = __decorate([
    (0, common_1.Injectable)()
], RequestLoggerMiddleware);
function createRequestLogger(serviceName) {
    const logger = new common_1.Logger(serviceName);
    return (req, res, next) => {
        const startTime = Date.now();
        logger.log(`← ${req.method} ${req.originalUrl} (from: ${req.ip})`);
        res.on('finish', () => {
            const duration = Date.now() - startTime;
            const statusCode = res.statusCode;
            const level = statusCode >= 400 ? '✗' : '→';
            logger.log(`${level} ${req.method} ${req.originalUrl} HTTP ${statusCode} (${duration}ms)`);
        });
        next();
    };
}
function parseCorsOrigins(envValue) {
    if (!envValue || envValue === '*')
        return true;
    return envValue.split(',').map((s) => s.trim()).filter(Boolean);
}
//# sourceMappingURL=request-logger.middleware.js.map