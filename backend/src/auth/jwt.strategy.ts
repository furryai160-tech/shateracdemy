
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor() {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: process.env.JWT_SECRET || 'secretKey',
        });
    }

    async validate(payload: any) {
        return {
            id: payload.sub,        // ← الأساسي المستخدم في كل مكان
            sub: payload.sub,
            userId: payload.sub,    // للتوافق مع الكود القديم
            username: payload.username,
            role: payload.role,
            tenantId: payload.tenantId,
        };
    }
}
