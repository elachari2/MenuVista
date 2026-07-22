import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      status: 'ok',
      service: 'menuvista-backend',
      timestamp: new Date().toISOString(),
    };
  }
}
