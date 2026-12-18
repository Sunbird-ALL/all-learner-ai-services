import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { HttpService } from '@nestjs/axios';
import { ScoresService } from './scores.service';
import { CacheService } from './cache/cache.service';

// MongoDB models ScoresService injects by name
const MODEL_NAMES = [
  'Score',
  'hexcodeMapping',
  'assessmentInput',
  'llmOutputLogs',
  'getSetResult',
  'towre',
  'vocabulary',
  'correct_practice_word',
  'AssessmentTracking',
  'AssessmentTrackingScoreDetail',
];

describe('ScoresService', () => {
  let service: ScoresService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScoresService,
        ...MODEL_NAMES.map((name) => ({
          provide: getModelToken(name),
          useValue: {},
        })),
        { provide: CacheService, useValue: {} },
        { provide: HttpService, useValue: {} },
      ],
    }).compile();

    service = module.get<ScoresService>(ScoresService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
