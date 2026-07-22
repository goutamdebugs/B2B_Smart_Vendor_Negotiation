export class ResponseDto<T> {
    Error: any;
    Result?: T | null;
    Success: boolean;
    TargetUrl?: string | null;
    UnAuthorizedRequest: boolean;
    StatusCode?: number;
    LogError?: any;

    constructor(
        result: T,
        success: boolean,
        unAuthorizedRequest: boolean,
        targetUrl: string | null = null,
        error: any = null,
        statusCode?: number,
        logError?: any
    ) {
        this.Error = error;
        this.Result = result;
        this.Success = success;
        this.TargetUrl = targetUrl;
        this.UnAuthorizedRequest = unAuthorizedRequest;
        this.StatusCode = statusCode;
        this.LogError = logError;
    }

    public static async ReturnResult<R>(el: () => Promise<R>): Promise<ResponseDto<R | null>> {
        try {
            const val = await el();
            return this.GetResult(val);
        } catch (error: any) {
            // 1. UserFriendlyException
            if (error.isCustom) {
                return this.GetError(error.message, error.statusCode, error);
            }

            // 2. Sequelize errors
            if (error.name && error.name.startsWith('Sequelize')) {
                const message = error.errors
                    ? error.errors.map((e: any) => e.message).join('; ')
                    : error.message;
                return this.GetError(message, 400, error);
            }

            
            console.error('Unhandled error:', error);
            return this.GetError(
                error.message || 'Internal Server Error', // এখানে আসল এরর মেসেজ পাঠানো হচ্ছে
                500, 
                error.stack || error // LogError ফিল্ডে পুরা স্ট্যাক পাঠানো হচ্ছে
            );
        }
    }

    public static GetResult<R>(result: R): ResponseDto<R> {
        return new ResponseDto<R>(result, true, false, '');
    }

    public static GetError<E>(message: string, statusCode: number, err?: any): ResponseDto<null> {
        return new ResponseDto<null>(null, false, false, '', message, statusCode, err);
    }
}