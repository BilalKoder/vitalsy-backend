import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { SafeUser } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(
    username: string,
    password: string,
  ): Promise<SafeUser | null> {
    const user = await this.usersService.findByUsername(username);
    if (!user) {
      return null;
    }

    const isValid = await this.usersService.validatePassword(
      password,
      user.passwordHash,
    );

    if (!isValid) {
      return null;
    }

    return this.usersService.toSafeUser(user);
  }

  async login(loginDto: LoginDto) {
    const validatedUser = await this.validateUser(
      loginDto.username,
      loginDto.password,
    );

    if (!validatedUser) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload: JwtPayload = {
      sub: validatedUser.id,
      username: validatedUser.username,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: validatedUser,
    };
  }
}
