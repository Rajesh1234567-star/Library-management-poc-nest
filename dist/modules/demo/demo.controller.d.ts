export declare class DemoController {
    getByUuid(id: string): {
        message: string;
        id: string;
        type: "string" | "number" | "bigint" | "boolean" | "symbol" | "undefined" | "object" | "function";
    };
    getWithInt(page: number, limit: number): {
        message: string;
        page: number;
        limit: number;
        type: "string" | "number" | "bigint" | "boolean" | "symbol" | "undefined" | "object" | "function";
    };
    getRequestId(requestId: string): {
        message: string;
        requestId: string;
    };
    testApiKey(body: any, requestId: string): {
        message: string;
        requestId: string;
        body: any;
    };
    testRoles(user: any): {
        message: string;
        user: any;
    };
    publicEndpoint(): {
        message: string;
        timestamp: string;
    };
    testError(type: string): {
        message: string;
        availableTypes: string[];
    };
    combinedFeatures(id: string, page: number, requestId: string): {
        message: string;
        id: string;
        page: number;
        requestId: string;
        timestamp: string;
    };
}
