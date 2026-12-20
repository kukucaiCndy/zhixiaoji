import { ExceptionFilter, ArgumentsHost } from '@nestjs/common';
export declare class GlobalExceptionFilter implements ExceptionFilter {
    private readonly servicePrefix;
    private readonly logger;
    constructor(servicePrefix?: number);
    catch(exception: unknown, host: ArgumentsHost): void;
    private computeCode;
    private mapStatusToCode;
}
