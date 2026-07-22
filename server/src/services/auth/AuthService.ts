// src/services/auth/AuthService.ts
import { BuyerRepo } from "../../repositories/buyer/BuyerRepo";
import { VendorRepo } from "../../repositories/vendor/VendorRepo";
import { RefreshTokenRepo } from "../../repositories/auth/RefreshTokenRepo";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";
import { TokenResponseDto } from "../../dtos/auth/TokenResponseDto";
import { BuyerLoginRequestDto } from "../../dtos/auth/BuyerLoginRequestDto";
import { VendorLoginRequestDto } from "../../dtos/auth/VendorLoginRequestDto";
import { signAccessToken, signRefreshToken, verifyAccessToken } from "../../utils/jwt";
import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid"; // for refresh token string
import { RegisterBuyerRequestDto } from "../../dtos/auth/RegisterBuyerRequestDto";
import { BuyerResponseDto } from "../../dtos/buyer/BuyerResponseDto";
import { VendorResponseDto } from "../../dtos/vendor/VendorResponseDto";
import { RegisterVendorRequestDto } from "../../dtos/auth/RegisterVendorRequestDto";
import { mapper } from "../../mapper";
import Vendor from "../../db/models/Vendor";
import Buyer from "../../db/models/Buyer";


export class AuthService {
  constructor(
    private buyerRepo: BuyerRepo = new BuyerRepo(),
    private vendorRepo: VendorRepo = new VendorRepo(),
    private refreshTokenRepo: RefreshTokenRepo = new RefreshTokenRepo()
  ) {}

  async buyerLogin(dto: BuyerLoginRequestDto): Promise<TokenResponseDto> {
    const buyer = await this.buyerRepo.findByEmail(dto.email);
    if (!buyer) throw new UserFriendlyException("Invalid email or password", 401);

    const isMatch = await bcrypt.compare(dto.password, buyer.passwordHash);
    if (!isMatch) throw new UserFriendlyException("Invalid email or password", 401);

    const payload = { id: buyer.id, email: buyer.email, userType: "buyer" };
    const accessToken = signAccessToken(payload);
    const refreshToken = uuidv4(); // use random string for refresh token

    await this.refreshTokenRepo.create({
      userType: "buyer",
      userId: buyer.id,
      token: refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: 900, // example
    };
  }

  async vendorLogin(dto: VendorLoginRequestDto): Promise<TokenResponseDto> {
    const vendor = await this.vendorRepo.findByEmail(dto.email);
    if (!vendor) throw new UserFriendlyException("Invalid email or password", 401);

    const isMatch = await bcrypt.compare(dto.password, vendor.passwordHash);
    if (!isMatch) throw new UserFriendlyException("Invalid email or password", 401);

    const payload = { id: vendor.id, email: vendor.email, userType: "vendor" };
    const accessToken = signAccessToken(payload);
    const refreshToken = uuidv4();

    await this.refreshTokenRepo.create({
      userType: "vendor",
      userId: vendor.id,
      token: refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: 900,
    };
  }

  async refreshToken(refreshToken: string): Promise<TokenResponseDto> {
    const stored = await this.refreshTokenRepo.findByToken(refreshToken);
    if (!stored || stored.revoked || stored.expiresAt < new Date()) {
      throw new UserFriendlyException("Invalid or expired refresh token", 401);
    }

    // Revoke old token
    await this.refreshTokenRepo.revokeToken(refreshToken);

    // Issue new tokens
    const payload = { id: stored.userId, userType: stored.userType };
    // get email from buyer/vendor repo if needed for access token; we can query
    let email = "";
    if (stored.userType === "buyer") {
      const buyer = await this.buyerRepo.findById(stored.userId);
      if (!buyer) throw new UserFriendlyException("User not found", 401);
      email = buyer.email;
    } else {
      const vendor = await this.vendorRepo.findById(stored.userId);
      if (!vendor) throw new UserFriendlyException("User not found", 401);
      email = vendor.email;
    }
   (payload as any)["email"] = email;
    const accessToken = signAccessToken(payload);
    const newRefreshToken = uuidv4();

    await this.refreshTokenRepo.create({
      userType: stored.userType,
      userId: stored.userId,
      token: newRefreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    return {
      accessToken,
      refreshToken: newRefreshToken,
      expiresIn: 900,
    };
  }

  async logout(refreshToken: string): Promise<void> {
    const stored = await this.refreshTokenRepo.findByToken(refreshToken);
    if (!stored) return; // already revoked or doesn't exist
    await this.refreshTokenRepo.revokeToken(refreshToken);
  }

// already in AuthService
async registerBuyer(dto: RegisterBuyerRequestDto): Promise<BuyerResponseDto> {
  const existing = await this.buyerRepo.findByEmail(dto.email);
  if (existing) throw new UserFriendlyException("Email already registered", 400);
  const passwordHash = await bcrypt.hash(dto.password, 10);
  const buyer = await this.buyerRepo.create({
    firstName: dto.firstName,
    lastName: dto.lastName,
    email: dto.email,
    passwordHash,
    companyId: dto.companyId,
    isActive: true,
  });
  return mapper.map(buyer, Buyer, BuyerResponseDto);
}

async registerVendor(dto: RegisterVendorRequestDto): Promise<VendorResponseDto> {
  const existing = await this.vendorRepo.findByEmail(dto.email);
  if (existing) throw new UserFriendlyException("Email already registered", 400);
  const passwordHash = await bcrypt.hash(dto.password, 10);
  const vendor = await this.vendorRepo.create({
    companyName: dto.companyName,
    contactPerson: dto.contactPerson,
    email: dto.email,
    passwordHash,
    phone: dto.phone,
    address: dto.address,
    isActive: true,
  });
  return mapper.map(vendor, Vendor, VendorResponseDto);
}
}