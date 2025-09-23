/* eslint-disable prettier/prettier */
import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  describe('createUser', () => {
    it('should create a new user', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1234567890'
      };
      const result = await service.createUser(userData);
      expect(result).toBeDefined();
      expect(result.email).toBe(userData.email);
      expect(result.password).not.toBe(userData.password); // Should be hashed
    });

    it('should throw error if email already exists', async () => {
      const userData = {
        email: 'duplicate@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1234567890'
      };
      await service.createUser(userData);
      await expect(service.createUser(userData)).rejects.toThrow();
    });
  });

  describe('findByEmail', () => {
    it('should find user by email', async () => {
      const userData = {
        email: 'find@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1234567890'
      };
      await service.createUser(userData);
      const user = await service.findByEmail(userData.email);
      expect(user).toBeDefined();
      expect(user.email).toBe(userData.email);
    });
  });

  describe('updateUser', () => {
    it('should update user profile', async () => {
      const user = await service.createUser({
        email: 'update@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1234567890'
      });

      const updateData = {
        firstName: 'Jane',
        lastName: 'Smith'
      };

      const result = await service.updateUser(user.id, updateData);
      expect(result.firstName).toBe(updateData.firstName);
      expect(result.lastName).toBe(updateData.lastName);
    });
  });

  describe('deleteUser', () => {
    it('should delete user', async () => {
      const user = await service.createUser({
        email: 'delete@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1234567890'
      });

      const result = await service.deleteUser(user.id);
      expect(result).toBeTruthy();
      await expect(service.findById(user.id)).rejects.toThrow();
    });
  });

  describe('validateUser', () => {
    it('should validate user credentials', async () => {
      const userData = {
        email: 'validate@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1234567890'
      };
      await service.createUser(userData);
      
      const validUser = await service.validateUser(userData.email, userData.password);
      expect(validUser).toBeDefined();
      expect(validUser.email).toBe(userData.email);
    });

    it('should return null for invalid credentials', async () => {
      const result = await service.validateUser('wrong@example.com', 'wrongpassword');
      expect(result).toBeNull();
    });
  });
});
