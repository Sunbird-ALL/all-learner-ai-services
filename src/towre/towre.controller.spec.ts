import { Test, TestingModule } from '@nestjs/testing';
import { TowreController } from './towre.controller';
import { TowreService } from './towre.service';
import { JwtAuthGuard } from 'src/auth/auth.guard';

describe('TowreController', () => {
  let controller: TowreController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TowreController],
      providers: [{ provide: TowreService, useValue: {} }],
    })
      // The guard is tested in auth.guard.spec.ts
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<TowreController>(TowreController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
