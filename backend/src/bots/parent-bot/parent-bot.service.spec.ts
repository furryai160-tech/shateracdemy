import { Test, TestingModule } from '@nestjs/testing';
import { ParentBotService } from './parent-bot.service';

describe('ParentBotService', () => {
  let service: ParentBotService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ParentBotService],
    }).compile();

    service = module.get<ParentBotService>(ParentBotService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
