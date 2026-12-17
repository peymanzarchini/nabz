import { HttpError } from "@/utils/httpError.js";
import { Auth } from "../model/auth.model.js";
import {
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  UpdateProfileInput,
} from "../validations/auth.schema.js";
import { Otp } from "../model/otp.model.js";
import { UserRole, UserStatus } from "@/types/index.js";
import {
  sendPasswordChangedNotification,
  sendPasswordResetEmail,
  sendVerificationEmail,
} from "@/modules/marketplace/services/email.service.js";
import { formatAuthResponse } from "../format-response/formatAuthREsponse.js";
import { Op } from "@sequelize/core";
import { AuthResponse, LoginResponse } from "../types/index.js";
import {
  generateAccessToken,
  generatePasswordResetToken,
  generateRefreshToken,
  TokenPair,
  verifyPasswordResetToken,
  verifyRefreshToken,
} from "@/utils/jwt.js";
import { env } from "@/config/env.js";
import { logger } from "@/config/logger.js";
import bcrypt from "bcrypt";
import { sequelize } from "@/config/database.js";

class AuthService {
  async register(data: RegisterInput): Promise<{ message: string }> {
    const existingUserByEmail = await Auth.findOne({ where: { email: data.email } });
    if (existingUserByEmail && existingUserByEmail.isVerified) {
      throw HttpError.conflict("این ایمیل قبلاً تایید شده و فعال است.");
    }

    const existingUserByPhone = await Auth.findOne({ where: { phoneNumber: data.phoneNumber } });
    if (
      existingUserByPhone &&
      existingUserByPhone.email !== data.email &&
      existingUserByPhone.isVerified
    ) {
      throw HttpError.conflict("این شماره موبایل قبلاً ثبت و تایید شده است. لطفاً وارد شوید.");
    }

    const otpCode: string = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt: Date = new Date(Date.now() + 2 * 60 * 1000);

    try {
      await sequelize.transaction(async (t) => {
        const otpRecord = await Otp.findOne({ where: { email: data.email }, transaction: t });
        if (otpRecord) {
          await otpRecord.update({ code: otpCode, expiresAt, attempts: 1 }, { transaction: t });
        } else {
          await Otp.create(
            { email: data.email, code: otpCode, expiresAt, attempts: 1 },
            { transaction: t },
          );
        }

        if (existingUserByEmail) {
          await existingUserByEmail.update(
            {
              firstName: data.firstName,
              lastName: data.lastName,
              password: data.password,
              phoneNumber: data.phoneNumber,
              status: UserStatus.PENDING,
            },
            { transaction: t },
          );
        } else if (existingUserByPhone) {
          await existingUserByPhone.update(
            {
              firstName: data.firstName,
              lastName: data.lastName,
              email: data.email,
              password: data.password,
              status: UserStatus.PENDING,
            },
            { transaction: t },
          );
        } else {
          await Auth.create(
            { ...data, status: UserStatus.PENDING, isVerified: false },
            { transaction: t },
          );
        }

        await sendVerificationEmail(data.email, otpCode);
      });
    } catch (error) {
      if (error instanceof Error && error.message === "Failed to send email") {
        throw HttpError.serviceUnavailable(
          "سرویس ایمیل در حال حاضر در دسترس نیست. لطفاً چند دقیقه دیگر تلاش کنید.",
        );
      }
      throw error;
    }

    return { message: "کد تایید با موفقیت به ایمیل شما ارسال شد." };
  }

  async resendCode(email: string): Promise<{ message: string }> {
    const normalizedEmail = email.toLowerCase().trim();
    const otpRecord = await Otp.findOne({ where: { email: normalizedEmail } });

    if (!otpRecord) {
      const existingUser = await Auth.findOne({ where: { email: normalizedEmail } });

      if (!existingUser) {
        throw HttpError.notFound(
          "برای این ایمیل درخواست کدی ثبت نشده است. لطفاً ابتدا ثبت‌نام کنید.",
        );
      }

      if (existingUser.isVerified) {
        throw HttpError.badRequest("این حساب کاربری قبلاً تایید شده است. لطفاً وارد شوید.");
      }

      const newCode: string = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt: Date = new Date(Date.now() + 2 * 60 * 1000);

      await Otp.create({ email: normalizedEmail, code: newCode, expiresAt, attempts: 1 });
      await sendVerificationEmail(normalizedEmail, newCode);

      return { message: "کد تایید جدید ارسال شد (تلاش 1 از ۳)" };
    }

    if (otpRecord.attempts >= 3) {
      await otpRecord.destroy();
      await Auth.destroy({ where: { email: normalizedEmail, isVerified: false } });
      throw HttpError.badRequest("تعداد دفعات ارسال کد به پایان رسید. لطفاً مجدداً ثبت‌نام کنید.");
    }

    const newCode: string = Math.floor(100000 + Math.random() * 900000).toString();
    await otpRecord.update({
      code: newCode,
      attempts: otpRecord.attempts + 1,
      expiresAt: new Date(Date.now() + 2 * 60 * 1000),
    });

    await sendVerificationEmail(normalizedEmail, newCode);

    return { message: `کد تایید جدید ارسال شد (تلاش ${otpRecord.attempts} از ۳)` };
  }

  async verifyEmail(email: string, code: string): Promise<{ message: string }> {
    const normalizedEmail = email.toLowerCase().trim();

    const otpRecord = await Otp.findOne({ where: { email: normalizedEmail } });

    if (!otpRecord) {
      throw HttpError.notFound(
        "درخواست کدی برای این ایمیل یافت نشد. لطفاً مجدداً ثبت‌نام کنید یا کد جدید درخواست کنید.",
      );
    }

    if (new Date() > otpRecord.expiresAt) {
      await otpRecord.destroy();
      throw HttpError.badRequest("کد تایید منقضی شده است. لطفاً کد جدید درخواست کنید.");
    }

    if (otpRecord.code !== code) {
      otpRecord.attempts += 1;

      if (otpRecord.attempts >= 5) {
        await otpRecord.destroy();
        await Auth.destroy({ where: { email: normalizedEmail, isVerified: false } });
        throw HttpError.forbidden(
          "تعداد دفعات وارد کردن کد اشتباه بیش از حد مجاز است. لطفاً مجدداً ثبت‌نام کنید.",
        );
      }

      await otpRecord.save();
      throw HttpError.badRequest(
        `کد وارد شده اشتباه است. ${5 - otpRecord.attempts} تلاش دیگر باقی مانده است.`,
      );
    }

    const user = await Auth.findOne({ where: { email: normalizedEmail } });
    if (!user) throw HttpError.notFound("کاربر مورد نظر یافت نشد.");

    await user.update({
      isVerified: true,
      status: UserStatus.ACTIVE,
    });

    await otpRecord.destroy();

    return { message: "حساب کاربری شما با موفقیت فعال شد." };
  }

  async sendPhoneOtp(phoneNumber: string): Promise<{ message: string }> {
    const user = await Auth.findOne({ where: { phoneNumber } });
    if (!user) throw HttpError.notFound("کاربری با این شماره موبایل یافت نشد.");
    if (!user.isVerified || user.status !== UserStatus.ACTIVE) {
      throw HttpError.forbidden("حساب کاربری شما فعال نیست یا مسدود شده است.");
    }

    const otpCode: string = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt: Date = new Date(Date.now() + 2 * 60 * 1000);

    await Otp.destroy({ where: { phoneNumber } });

    await Otp.create({ phoneNumber, code: otpCode, expiresAt, attempts: 1 });

    logger.info(`\n========================================`);
    logger.info(`📱 [DEV MODE] Phone OTP`);
    logger.info(`To: ${phoneNumber}`);
    logger.info(`🔢 Code: ${otpCode}`);
    logger.info(`========================================\n`);

    return { message: "کد تایید با موفقیت به شماره موبایل ارسال شد." };
  }

  async login(data: LoginInput): Promise<LoginResponse> {
    const { identifier, password } = data;

    const user = await Auth.withScope("withPassword").findOne({
      where: {
        [Op.or]: [{ email: identifier.toLowerCase() }, { phoneNumber: identifier }],
      },
    });

    if (!user) {
      throw HttpError.unAuthorized("ایمیل/شماره موبایل یا رمز عبور اشتباه است.");
    }

    const isMatch = await user.validPassword(password);
    if (!isMatch) {
      throw HttpError.unAuthorized("ایمیل/شماره موبایل یا رمز عبور اشتباه است.");
    }

    if (!user.isVerified || user.status !== UserStatus.ACTIVE) {
      throw HttpError.forbidden(
        "حساب کاربری شما فعال نیست. لطفاً ابتدا ثبت‌نام خود را تکمیل کنید.",
      );
    }

    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    return {
      user: formatAuthResponse(user),
      accessToken,
      refreshToken,
    };
  }

  async loginWithOtp(phoneNumber: string, code: string): Promise<LoginResponse> {
    const otpRecord = await Otp.findOne({ where: { phoneNumber } });

    if (!otpRecord) {
      throw HttpError.notFound(
        "درخواست کدی برای این شماره یافت نشد. لطفاً مجدداً درخواست کد کنید.",
      );
    }

    if (new Date() > otpRecord.expiresAt) {
      await otpRecord.destroy();
      throw HttpError.badRequest("کد تایید منقضی شده است. لطفاً کد جدید درخواست کنید.");
    }

    if (otpRecord.code !== code) {
      otpRecord.attempts += 1;
      if (otpRecord.attempts >= 5) {
        await otpRecord.destroy();
        throw HttpError.forbidden("تعداد دفعات وارد کردن کد اشتباه بیش از حد مجاز است.");
      }
      await otpRecord.save();
      throw HttpError.badRequest(
        `کد وارد شده اشتباه است. ${5 - otpRecord.attempts} تلاش دیگر باقی مانده است.`,
      );
    }

    const user = await Auth.findOne({ where: { phoneNumber } });
    if (!user) throw HttpError.notFound("کاربر یافت نشد.");

    await otpRecord.destroy();

    const payload = { id: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    return {
      user: formatAuthResponse(user),
      accessToken,
      refreshToken,
    };
  }

  async refreshToken(refreshToken: string): Promise<TokenPair> {
    try {
      const decoded = verifyRefreshToken(refreshToken);
      const user = await Auth.findByPk(decoded.id);
      if (!user) {
        throw HttpError.unAuthorized("کاربر یافت نشد");
      }

      const tokenPayload = {
        id: user.id,
        email: user.email,
        role: user.role,
      };

      return {
        accessToken: generateAccessToken(tokenPayload),
        refreshToken: generateRefreshToken(tokenPayload),
      };
    } catch (error) {
      if (error instanceof HttpError) {
        throw error;
      }
      throw HttpError.unAuthorized("رفرش توکن نامعتبر است یا منقضی شده است");
    }
  }

  async getProfile(userId: string): Promise<AuthResponse> {
    const user = await Auth.findByPk(userId);

    if (!user) {
      throw HttpError.notFound("کاربر یافت نشد");
    }

    return formatAuthResponse(user);
  }

  async changePassword(userId: string, data: ChangePasswordInput): Promise<{ message: string }> {
    const user = await Auth.withScope("withPassword").findByPk(userId);
    if (!user) throw HttpError.notFound("کاربر یافت نشد.");

    const isMatch = await user.validPassword(data.currentPassword);
    if (!isMatch) throw HttpError.unAuthorized("رمز عبور فعلی اشتباه است.");

    const hashedPassword = await bcrypt.hash(data.newPassword, 12);

    user.password = hashedPassword;
    await user.save({ hooks: false });

    await sendPasswordChangedNotification(user.email);
    return { message: "رمز عبور با موفقیت تغییر کرد." };
  }

  async forgotPassword(data: ForgotPasswordInput): Promise<{ message: string }> {
    const user = await Auth.findOne({ where: { email: data.email } });

    if (!user) {
      throw HttpError.notFound("کاربری با این ایمیل یافت نشد.");
    }

    const resetToken = generatePasswordResetToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    const resetLink = `${env.clientUrl}/reset-password?token=${resetToken}`;

    await sendPasswordResetEmail(user.email, resetLink);

    return { message: "لینک بازیابی با موفقیت برای شما ارسال شد." };
  }

  async resetPassword(data: ResetPasswordInput): Promise<{ message: string }> {
    let decoded;
    try {
      decoded = verifyPasswordResetToken(data.token);
    } catch (error) {
      logger.error(error);
      throw HttpError.badRequest("توکن نامعتبر یا منقضی شده است");
    }

    const user = await Auth.scope("withPassword").findByPk(decoded.id);
    if (!user) throw HttpError.notFound("کاربر یافت نشد");

    user.password = data.newPassword;
    await user.save();

    await sendPasswordChangedNotification(user.email);
    return { message: "رمز عبور با موفقیت بازیابی شد." };
  }

  async updateUserRole(userId: string, role: UserRole): Promise<{ message: string }> {
    const user = await Auth.findByPk(userId);
    if (!user) throw HttpError.notFound("کاربر مورد نظر یافت نشد.");

    user.role = role;
    await user.save();

    return { message: "نقش کاربر با موفقیت تغییر کرد." };
  }

  async updateProfile(
    userId: string,
    data: UpdateProfileInput,
    avatar?: string,
  ): Promise<AuthResponse> {
    const user = await Auth.findByPk(userId);
    if (!user) throw HttpError.notFound("کاربر یافت نشد");

    if (data.firstName) user.firstName = data.firstName;
    if (data.lastName) user.lastName = data.lastName;
    if (avatar) user.avatar = `/uploads/${avatar}`;

    await user.save();
    return formatAuthResponse(user);
  }
}

export const authService = new AuthService();
