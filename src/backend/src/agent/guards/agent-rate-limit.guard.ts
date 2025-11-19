import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';

interface RateEntry {
  count: number;
  resetAt: number;
}

interface RateLimitedRequest {
  user?: { id?: string };
  ip?: string;
}

@Injectable()
export class AgentRateLimitGuard implements CanActivate {
  private readonly requests = new Map<string, RateEntry>();
  private readonly windowMs = 60_000;
  private readonly maxRequests = 10;

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<RateLimitedRequest>();
    const key = this.getKey(request);
    const now = Date.now();
    const entry = this.requests.get(key);

    if (!entry || entry.resetAt <= now) {
      this.requests.set(key, { count: 1, resetAt: now + this.windowMs });
      return true;
    }

    if (entry.count >= this.maxRequests) {
      throw new HttpException(
        `Limite de ${this.maxRequests} requisições por minuto atingido. Tente novamente em instantes.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    entry.count += 1;
    return true;
  }

  private getKey(request: RateLimitedRequest) {
    return request?.user?.id ?? request?.ip ?? 'anonymous';
  }
}
