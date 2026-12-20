"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyInternalKeySafe = void 0;
exports.buildPaginatedResponse = buildPaginatedResponse;
exports.successResponse = successResponse;
exports.errorResponse = errorResponse;
var internal_key_util_1 = require("./internal-key.util");
Object.defineProperty(exports, "verifyInternalKeySafe", { enumerable: true, get: function () { return internal_key_util_1.verifyInternalKeySafe; } });
function buildPaginatedResponse(items, total, page, pageSize) {
    return {
        items,
        total,
        page,
        pageSize,
    };
}
function successResponse(data, message = 'ok') {
    return {
        code: 0,
        data,
        message,
    };
}
function errorResponse(code, message, details) {
    return {
        code,
        data: null,
        message,
        details,
    };
}
//# sourceMappingURL=index.js.map