import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { User, UserDocument } from '../schemas/user.schema';
import { envConfig } from '../config/env.config';
import { SocialLoginDto } from './dto/social-login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
  ) {}


  async generateTokens(user: UserDocument) {
    const payload = {
      email: user.email,
      sub: user._id,
      provider: user.provider,
    };

    const accessToken = this.jwtService.sign(payload);

    // Create refresh token using a separate JWT service instance
    const refreshToken = this.jwtService.sign(payload, {
      secret: envConfig.jwt.refreshSecret,
      expiresIn: '7d',
    });

    // Save refresh token to user
    await this.userModel.findByIdAndUpdate(user._id, {
      refreshToken,
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        provider: user.provider,
      },
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      const decoded = this.jwtService.verify(refreshToken, {
        secret: envConfig.jwt.refreshSecret,
      });

      const user = await this.userModel.findById(decoded.sub);
      if (!user || user.refreshToken !== refreshToken) {
        throw new Error('Invalid refresh token');
      }

      return this.generateTokens(user);
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  async logout(userId: string) {
    await this.userModel.findByIdAndUpdate(userId, {
      refreshToken: null,
    });
  }

  /**
   * Xử lý đăng nhập social từ frontend
   * @param socialLoginDto - Thông tin từ frontend SDK
   * @returns AuthResponseDto
   */
  async socialLogin(socialLoginDto: SocialLoginDto) {
    try {
      // 1. Kiểm tra thông tin bắt buộc
      if (!socialLoginDto.provider || !socialLoginDto.providerId || !socialLoginDto.email || !socialLoginDto.name) {
        throw new HttpException('Missing required fields', HttpStatus.BAD_REQUEST);
      }

      // 2. Kiểm tra email hợp lệ
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(socialLoginDto.email)) {
        throw new HttpException('Invalid email format', HttpStatus.BAD_REQUEST);
      }

      // 3. Kiểm tra provider hợp lệ
      const validProviders = ['google', 'facebook'];
      if (!validProviders.includes(socialLoginDto.provider)) {
        throw new HttpException('Invalid provider', HttpStatus.BAD_REQUEST);
      }

      // 4. Tìm user hiện tại hoặc tạo mới
      let user = await this.userModel.findOne({
        email: socialLoginDto.email,
        provider: socialLoginDto.provider,
      });

      if (!user) {
        // Tạo user mới
        user = new this.userModel({
          name: socialLoginDto.name,
          email: socialLoginDto.email,
          avatar: socialLoginDto.avatar || '',
          provider: socialLoginDto.provider,
          providerId: socialLoginDto.providerId,
          isActive: true,
        });
        await user.save();
      } else {
        // Cập nhật thông tin user nếu có thay đổi
        const updateData: any = {
          name: socialLoginDto.name,
          providerId: socialLoginDto.providerId,
        };
        
        if (socialLoginDto.avatar) {
          updateData.avatar = socialLoginDto.avatar;
        }

        user = await this.userModel.findByIdAndUpdate(
          user._id,
          updateData,
          { new: true }
        );
      }

      // 5. Kiểm tra user có bị khóa không
      if (!user.isActive) {
        throw new HttpException('Account is deactivated', HttpStatus.FORBIDDEN);
      }

      // 6. Tạo tokens
      const tokens = await this.generateTokens(user);

      return {
        success: true,
        message: 'Login successful',
        ...tokens,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException('Social login failed', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * Xác thực access token từ OAuth provider (optional - có thể implement sau)
   * @param accessToken - Token từ OAuth provider
   * @param provider - Provider name
   * @returns boolean
   */
  private async verifyProviderToken(accessToken: string, provider: string): Promise<boolean> {
    // TODO: Implement verification với Google/Facebook API
    // Hiện tại return true để test, sau này cần verify thật
    return true;
  }

  /**
   * Kiểm tra user có tồn tại không
   * @param email - Email của user
   * @param provider - Provider name
   * @returns boolean
   */
  async checkUserExists(email: string, provider: string): Promise<boolean> {
    const user = await this.userModel.findOne({
      email,
      provider,
    });
    return !!user;
  }

  /**
   * Lấy thông tin user theo email và provider
   * @param email - Email của user
   * @param provider - Provider name
   * @returns UserDocument | null
   */
  async getUserByEmailAndProvider(email: string, provider: string): Promise<UserDocument | null> {
    return await this.userModel.findOne({
      email,
      provider,
    });
  }
}
