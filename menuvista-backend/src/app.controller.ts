import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  /** Health check pour vérifier que l'API est opérationnelle. */
  @Get('health')
  getHealth() {
    return this.appService.getHealth();
  }
}
