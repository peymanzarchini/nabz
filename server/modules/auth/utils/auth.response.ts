import { Auth } from "@/modules/auth/model/auth.model.js";
import { AuthResponse } from "@/modules/auth/types/index.js";

export function formatAuthResponse(user: Auth): AuthResponse {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phoneNumber: user.phoneNumber,
    avatar: user.avatar,
    role: user.role,
    status: user.status,
    isVerified: user.isVerified,
  };
}
