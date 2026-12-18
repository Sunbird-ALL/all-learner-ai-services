import { Test, TestingModule } from '@nestjs/testing';
import { HttpService } from '@nestjs/axios';
import { ScoresController } from './scores.controller';
import { ScoresService } from './scores.service';
import { CacheService } from './cache/cache.service';
import { JwtAuthGuard } from 'src/auth/auth.guard';

describe('ScoresController', () => {
  let controller: ScoresController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ScoresController],
      // The controller injects ScoresService, HttpService and CacheService
      providers: [
        { provide: ScoresService, useValue: {} },
        { provide: HttpService, useValue: {} },
        { provide: CacheService, useValue: {} },
      ],
    })
      // The guard is tested in auth.guard.spec.ts
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<ScoresController>(ScoresController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
