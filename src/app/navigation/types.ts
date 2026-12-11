import {NavigatorScreenParams} from '@react-navigation/native';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type BookDetailsParams = {bookId: string; title?: string};

export type HomeStackParamList = {
  HomeList: undefined;
  BookDetails: BookDetailsParams;
};

export type FavouritesStackParamList = {
  FavouritesList: undefined;
  BookDetails: BookDetailsParams;
};

export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  FavouritesTab: NavigatorScreenParams<FavouritesStackParamList>;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends MainTabParamList {}
  }
}
