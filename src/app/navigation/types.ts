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

export type NotesStackParamList = {
  NotesList: undefined;
  BookDetails: BookDetailsParams;
};

export type ProfileStackParamList = {
  Profile: undefined;
};

export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  FavouritesTab: NavigatorScreenParams<FavouritesStackParamList>;
  NotesTab: NavigatorScreenParams<NotesStackParamList>;
  ProfileTab: NavigatorScreenParams<ProfileStackParamList>;
};

declare global {
  namespace ReactNavigation {
    // React Navigation's documented pattern for typed root params requires
    // this interface shape; a type alias conflicts with its own ambient declaration.
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface RootParamList extends MainTabParamList {}
  }
}
