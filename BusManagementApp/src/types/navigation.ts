import { RouteProp, ParamListBase } from "@react-navigation/native";

// Define stack routes with index signature
export type RootStackParamList = ParamListBase & {
  Login: undefined;
  SignUp: undefined;
  Dashboard: undefined;
  "(tabs)": {
    screens: RootTabParamList;
  };
  [key: string]: undefined | any; // Index signature to satisfy ParamListBase
};

// Define tab routes (nested under (tabs))
export type RootTabParamList = {
  buses: undefined;
  students: undefined;
  presets: undefined;
  vote: undefined;
};

// Optional: Define route props if needed
export type RootStackRouteProps<RouteName extends keyof RootStackParamList> =
  RouteProp<RootStackParamList, RouteName>;
export type RootTabRouteProps<RouteName extends keyof RootTabParamList> =
  RouteProp<RootTabParamList, RouteName>;
