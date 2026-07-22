import {
  Controller, Post, Body, Route, Tags, Request
} from "tsoa";
import { AuthService } from "../../services/auth/AuthService";
import { BuyerLoginRequestDto } from "../../dtos/auth/BuyerLoginRequestDto";
import { VendorLoginRequestDto } from "../../dtos/auth/VendorLoginRequestDto";
import { RefreshTokenRequestDto } from "../../dtos/auth/RefreshTokenRequestDto";
import { LogoutRequestDto } from "../../dtos/auth/LogoutRequestDto";
import { RegisterBuyerRequestDto } from "../../dtos/auth/RegisterBuyerRequestDto";
import { RegisterVendorRequestDto } from "../../dtos/auth/RegisterVendorRequestDto";
import { TokenResponseDto } from "../../dtos/auth/TokenResponseDto";
import { BuyerResponseDto } from "../../dtos/buyer/BuyerResponseDto";
import { VendorResponseDto } from "../../dtos/vendor/VendorResponseDto";

@Route("auth")
@Tags("Auth")
export class AuthController extends Controller {
  constructor(private authService: AuthService = new AuthService()) {
    super();
  }

  @Post("buyer/login")
  public async buyerLogin(
    @Body() body: BuyerLoginRequestDto
  ): Promise<TokenResponseDto> {
    return this.authService.buyerLogin(body);
  }

  @Post("vendor/login")
  public async vendorLogin(
    @Body() body: VendorLoginRequestDto
  ): Promise<TokenResponseDto> {
    return this.authService.vendorLogin(body);
  }

  @Post("refresh")
  public async refreshToken(
    @Body() body: RefreshTokenRequestDto
  ): Promise<TokenResponseDto> {
    return this.authService.refreshToken(body.refreshToken);
  }

  @Post("logout")
  public async logout(
    @Body() body: LogoutRequestDto
  ): Promise<void> {
    await this.authService.logout(body.refreshToken);
  }

  @Post("buyer/register")
  public async buyerRegister(
    @Body() body: RegisterBuyerRequestDto
  ): Promise<BuyerResponseDto> {
    return this.authService.registerBuyer(body);
  }

  @Post("vendor/register")
  public async vendorRegister(
    @Body() body: RegisterVendorRequestDto
  ): Promise<VendorResponseDto> {
    return this.authService.registerVendor(body);
  }
}