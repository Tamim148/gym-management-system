import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  AiChatRequestSchema,
  AiChatResponse,
  RequestAuthContext,
} from '@vintage/shared';
import { CurrentUser, Public } from '../auth/auth.decorators';
import { AiService } from './ai.service';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Public()
  @Throttle({ default: { limit: 15, ttl: 60_000 } })
  @Post('chat')
  @HttpCode(HttpStatus.OK)
  async chat(
    @Body() body: Record<string, unknown>,
    // Public route: JwtAuthGuard sets the user only for a valid token of an active account.
    @CurrentUser() user?: RequestAuthContext,
  ): Promise<AiChatResponse> {
    const parsed = AiChatRequestSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException({
        message: 'Invalid AI chat request payload',
        errors: parsed.error.flatten(),
      });
    }

    const authCtx = user ?? null;
    if (parsed.data.confirmAction && !authCtx) {
      throw new UnauthorizedException(
        'Authentication required to confirm AI write actions',
      );
    }

    return this.aiService.chat(parsed.data, authCtx);
  }
}
