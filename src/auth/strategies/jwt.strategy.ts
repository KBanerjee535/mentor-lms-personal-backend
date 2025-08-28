import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';

export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      // Define multiple extractors: from Authorization header and query params
      jwtFromRequest: ExtractJwt.fromExtractors([
        // Extract token from Authorization header as Bearer token
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        // Custom extractor to get token from query parameters
        (req: Request) => {
          // Assuming the query parameter is named 'access_token'
          return (req.query.access_token as string) || null;
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: 'secret', // Replace with your actual secret or use config service
    });
  }

  async validate(payload: any) {
    return { userId: payload.sub, email: payload.email, role: payload.role };
  }
}
