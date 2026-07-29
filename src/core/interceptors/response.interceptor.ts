import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';
import { ApiResponse } from '../interfaces/api-response.interface';

function isApiResponse(value: unknown): value is ApiResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'status' in value &&
    'message' in value &&
    'data' in value
  );
}

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(
    _context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse> {
    return next.handle().pipe(
      map((payload) => {
        if (isApiResponse(payload)) {
          return payload;
        }

        if (
          typeof payload === 'object' &&
          payload !== null &&
          'message' in payload &&
          'data' in payload
        ) {
          const { message, data } = payload as {
            message: string;
            data: unknown;
          };
          return {
            status: true,
            message: message ?? 'OK',
            data,
          };
        }

        return {
          status: true,
          message: 'OK',
          data: payload ?? null,
        };
      }),
    );
  }
}
