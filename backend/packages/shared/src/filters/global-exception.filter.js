"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var GlobalExceptionFilter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlobalExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
let GlobalExceptionFilter = GlobalExceptionFilter_1 = class GlobalExceptionFilter {
    constructor(servicePrefix = 10) {
        this.servicePrefix = servicePrefix;
        this.logger = new common_1.Logger(GlobalExceptionFilter_1.name);
    }
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const request = ctx.getRequest();
        const response = ctx.getResponse();
        const method = request.method;
        const url = request.url;
        let status = common_1.HttpStatus.INTERNAL_SERVER_ERROR;
        let code = this.computeCode(500);
        let message = '服务器内部错误';
        if (exception instanceof common_1.HttpException) {
            status = exception.getStatus();
            const exceptionResponse = exception.getResponse();
            if (typeof exceptionResponse === 'object') {
                if (exceptionResponse.message && Array.isArray(exceptionResponse.message)) {
                    message = exceptionResponse.message[0];
                }
                else if (exceptionResponse.message) {
                    message = exceptionResponse.message;
                }
                else {
                    message = exceptionResponse.error || '请求错误';
                }
            }
            else {
                message = exceptionResponse;
            }
            code = this.mapStatusToCode(status);
            this.logger.error(`[HTTP ${status}] ${method} ${url} - ${message}`);
        }
        else {
            this.logger.error(`[HTTP 500] ${method} ${url} - ${exception instanceof Error ? exception.message : String(exception)}`, exception instanceof Error ? exception.stack : undefined);
        }
        response.status(status).json({
            code,
            data: null,
            message,
        });
    }
    computeCode(subcode) {
        return this.servicePrefix * 1000 + subcode;
    }
    mapStatusToCode(status) {
        const subcodeMap = {
            [common_1.HttpStatus.BAD_REQUEST]: 4,
            [common_1.HttpStatus.UNAUTHORIZED]: 1,
            [common_1.HttpStatus.FORBIDDEN]: 3,
            [common_1.HttpStatus.NOT_FOUND]: 10,
            [common_1.HttpStatus.CONFLICT]: 2,
            [common_1.HttpStatus.UNPROCESSABLE_ENTITY]: 4,
        };
        return this.computeCode(subcodeMap[status] ?? status);
    }
};
exports.GlobalExceptionFilter = GlobalExceptionFilter;
exports.GlobalExceptionFilter = GlobalExceptionFilter = GlobalExceptionFilter_1 = __decorate([
    (0, common_1.Catch)(),
    __metadata("design:paramtypes", [Number])
], GlobalExceptionFilter);
//# sourceMappingURL=global-exception.filter.js.map