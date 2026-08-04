import { BadRequestException } from '@nestjs/common';
import { ImageValidationService } from './image-validation.service';

// Mock sharp module for tests
jest.mock('sharp', () => {
  return jest.fn().mockImplementation((filePath: string) => ({
    metadata: jest.fn().mockImplementation(async () => {
      if (filePath.includes('invalid') || filePath.includes('corrupt')) {
        throw new Error('unsupported image format');
      }
      if (filePath.includes('svg')) {
        return { format: 'svg' };
      }
      return { format: 'jpeg' };
    }),
  }));
});

jest.mock('fs', () => ({
  existsSync: jest.fn().mockReturnValue(true),
  unlinkSync: jest.fn(),
}));

describe('ImageValidationService', () => {
  let service: ImageValidationService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ImageValidationService();
  });

  it('devrait être défini', () => {
    expect(service).toBeDefined();
  });

  it('devrait valider une image JPEG valide sans exception', async () => {
    await expect(
      service.validateImageFile('uploads/menu.jpg', 50000),
    ).resolves.not.toThrow();
  });

  it('devrait lever BadRequestException pour un fichier vide (size = 0)', async () => {
    await expect(
      service.validateImageFile('uploads/empty.jpg', 0),
    ).rejects.toThrow(BadRequestException);
    await expect(
      service.validateImageFile('uploads/empty.jpg', 0),
    ).rejects.toThrow('vide');
  });

  it('devrait lever BadRequestException pour un fichier corrompu', async () => {
    await expect(
      service.validateImageFile('uploads/corrupt.jpg', 5000),
    ).rejects.toThrow(BadRequestException);
  });

  it('devrait lever BadRequestException pour un format non supporté (SVG)', async () => {
    await expect(
      service.validateImageFile('uploads/menu.svg', 5000),
    ).rejects.toThrow(BadRequestException);
  });
});
