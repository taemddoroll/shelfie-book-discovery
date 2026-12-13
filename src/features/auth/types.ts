export type AuthUser = {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
};

export type LoginRequest = {
  username: string;
  password: string;
};

export type LoginResponse = AuthUser & {
  accessToken: string;
  refreshToken?: string;
};

export type RegisterRequest = {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
};

export type RegisterResponse = {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
};
