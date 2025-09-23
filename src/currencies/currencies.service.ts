/* eslint-disable prettier/prettier */
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Currency, CurrencyDocument } from './schemas/currency.schema';
import { CreateCurrencyDto } from './dto/create-currency.dto';
import { UpdateCurrencyDto } from './dto/update-currency.dto';

@Injectable()
export class CurrenciesService {
  constructor(
    @InjectModel(Currency.name) private currencyModel: Model<CurrencyDocument>,
  ) {}

  async create(createCurrencyDto: CreateCurrencyDto): Promise<Currency> {
    const existingCurrency = await this.currencyModel
      .findOne({ code: createCurrencyDto.code })
      .exec();
    if (existingCurrency) {
      throw new ConflictException(
        `Currency with code ${createCurrencyDto.code} already exists`,
      );
    }

    const createdCurrency = new this.currencyModel(createCurrencyDto);
    return createdCurrency.save();
  }

  async findAll(): Promise<Currency[]> {
    return this.currencyModel.find().exec();
  }

  async findOne(id: string): Promise<Currency> {
    const currency = await this.currencyModel.findById(id).exec();
    if (!currency) {
      throw new NotFoundException(`Currency with ID ${id} not found`);
    }
    return currency;
  }

  async findByCode(code: string): Promise<Currency> {
    const currency = await this.currencyModel.findOne({ code }).exec();
    if (!currency) {
      throw new NotFoundException(`Currency with code ${code} not found`);
    }
    return currency;
  }

  async update(
    id: string,
    updateCurrencyDto: UpdateCurrencyDto,
  ): Promise<Currency> {
    if (updateCurrencyDto.code) {
      const existingCurrency = await this.currencyModel
        .findOne({
          code: updateCurrencyDto.code,
          _id: { $ne: id },
        })
        .exec();

      if (existingCurrency) {
        throw new ConflictException(
          `Currency with code ${updateCurrencyDto.code} already exists`,
        );
      }
    }

    const updatedCurrency = await this.currencyModel
      .findByIdAndUpdate(id, updateCurrencyDto, { new: true })
      .exec();

    if (!updatedCurrency) {
      throw new NotFoundException(`Currency with ID ${id} not found`);
    }
    return updatedCurrency;
  }

  async remove(id: string): Promise<Currency> {
    const deletedCurrency = await this.currencyModel
      .findByIdAndDelete(id)
      .exec();
    if (!deletedCurrency) {
      throw new NotFoundException(`Currency with ID ${id} not found`);
    }
    return deletedCurrency;
  }
}
