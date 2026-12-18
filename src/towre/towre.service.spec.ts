import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { TowreService } from './towre.service';
import { Towre } from '../schemas/towre.schema';
import { correct_practice_word } from '../schemas/correctPractice';
import { correct_vocabulary_word } from '../schemas/correctRecalledWord';

describe('TowreService', () => {
  let service: TowreService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TowreService,
        // TowreService injects three MongoDB models, ConfigService and HttpService
        { provide: getModelToken(Towre.name), useValue: {} },
        { provide: getModelToken(correct_practice_word.name), useValue: {} },
        { provide: getModelToken(correct_vocabulary_word.name), useValue: {} },
        { provide: ConfigService, useValue: { get: jest.fn() } },
        { provide: HttpService, useValue: {} },
      ],
    }).compile();

    service = module.get<TowreService>(TowreService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
