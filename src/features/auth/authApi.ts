import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';
import {DUMMYJSON_BASE_URL} from '../../services/apiConfig';
import {LoginRequest, LoginResponse, RegisterRequest, RegisterResponse} from './types';

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({baseUrl: DUMMYJSON_BASE_URL}),
  endpoints: builder => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: credentials => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    // DummyJSON has a fixed set of auth users, so a "real" account can't be
    // created. We simulate registration by POSTing to /users/add (the brief
    // allows this) and send the user to Login afterwards.
    register: builder.mutation<RegisterResponse, RegisterRequest>({
      query: input => ({
        url: '/users/add',
        method: 'POST',
        body: input,
      }),
    }),
  }),
});

export const {useLoginMutation, useRegisterMutation} = authApi;
