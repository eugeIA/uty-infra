/* eslint-disable prettier/prettier */
import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

describe('UsersController', () => {
  let controller: UsersController;
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: {
            createUser: jest.fn(),
            findByEmail: jest.fn(),
            findById: jest.fn(),
            updateUser: jest.fn(),
            deleteUser: jest.fn(),
            validateUser: jest.fn()
          }
        }
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get<UsersService>(UsersService);
  });

  describe('createUser', () => {
    it('should create a new user', async () => {
      const userDto = {
        email: 'test@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1234567890'
      };
      
      jest.spyOn(service, 'createUser').mockResolvedValue({
        id: '1',
        ...userDto,
        password: 'hashed_password',
        createdAt: new Date()
      });

      const result = await controller.createUser(userDto);
      expect(result).toBeDefined();
      expect(result.email).toBe(userDto.email);
      expect(result.password).not.toBe(userDto.password);
    });

    it('should throw error if email exists', async () => {
      const userDto = {
        email: 'existing@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1234567890'
      };

      jest.spyOn(service, 'createUser').mockRejectedValue(new Error('Email already exists'));

      await expect(controller.createUser(userDto)).rejects.toThrow('Email already exists');
    });
  });

  describe('getProfile', () => {
    it('should return user profile', async () => {
      const userId = '1';
      const mockUser = {
        id: userId,
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1234567890',
        createdAt: new Date()
      };

      jest.spyOn(service, 'findById').mockResolvedValue(mockUser);

      const result = await controller.getProfile(userId);
      expect(result).toEqual(mockUser);
    });
  });

  describe('updateProfile', () => {
    it('should update user profile', async () => {
      const userId = '1';
      const updateDto = {
        firstName: 'Jane',
        lastName: 'Smith'
      };

      const mockUpdatedUser = {
        id: userId,
        email: 'test@example.com',
        ...updateDto,
        phoneNumber: '+1234567890',
        createdAt: new Date()
      };

      jest.spyOn(service, 'updateUser').mockResolvedValue(mockUpdatedUser);

      const result = await controller.updateProfile(userId, updateDto);
      expect(result).toEqual(mockUpdatedUser);
    });
  });

  describe('deleteAccount', () => {
    it('should delete user account', async () => {
      const userId = '1';
      
      jest.spyOn(service, 'deleteUser').mockResolvedValue(true);

      const result = await controller.deleteAccount(userId);
      expect(result).toBeTruthy();
    });
  });

  describe('validateCredentials', () => {
    it('should validate user credentials', async () => {
      const credentials = {
        email: 'test@example.com',
        password: 'password123'
      };

      const mockUser = {
        id: '1',
        email: credentials.email,
        firstName: 'John',
        lastName: 'Doe'
      };

      jest.spyOn(service, 'validateUser').mockResolvedValue(mockUser);

      const result = await controller.validateCredentials(credentials);
      expect(result).toEqual(mockUser);
    });

    it('should return null for invalid credentials', async () => {
      const credentials = {
        email: 'wrong@example.com',
        password: 'wrongpassword'
      };

      jest.spyOn(service, 'validateUser').mockResolvedValue(null);

      const result = await controller.validateCredentials(credentials);
      expect(result).toBeNull();
    });
  });
});
