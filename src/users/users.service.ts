import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UserEntity } from './entities/user.entity';

export type SafeUser = Omit<UserEntity, 'passwordHash'>;

@Injectable()
export class UsersService {
  private readonly users: UserEntity[] = [
    {
      id: 1,
      username: 'demo',
      displayName: 'Demo User',
      passwordHash: bcrypt.hashSync('changeme', 10),
    },
  ];

  async findByUsername(username: string): Promise<UserEntity | undefined> {
    return this.users.find((user) => user.username === username);
  }

  async findById(id: number): Promise<UserEntity | undefined> {
    return this.users.find((user) => user.id === id);
  }

  toSafeUser(user: UserEntity): SafeUser {
    const { passwordHash, ...safeUser } = user;
    return safeUser;
  }

  async validatePassword(
    plainText: string,
    hash: string,
  ): Promise<boolean> {
    return bcrypt.compare(plainText, hash);
  }
}
