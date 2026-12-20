import { NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
export declare class RequestLoggerMiddleware implements NestMiddleware {
    private readonly logger;
    use(req: Request, res: Response, next: NextFunction): void;
}
export declare function createRequestLogger(serviceName: string): (req: Request, res: Response, next: NextFunction) => void;
export declare function parseCorsOrigins(envValue?: string): string[] | boolean;
