import { ComponentProps, ReactNode } from "react";
import { useColorScheme, View } from "react-native";
import { night, paper } from "./Wardrobe";

export const ThemeView = ({
  classNameStyle,
  customStyle,
  children,
}: {
  children: ReactNode;
  classNameStyle?: ComponentProps<"div">["className"];
  customStyle?: {};
}) => {
  const isDarkMode = useColorScheme() === "dark";
  return (
    <View
      className={classNameStyle || ""}
      style={[
        {
          flex: 1,
          backgroundColor: isDarkMode ? night.bg : paper.bg,
        },
        customStyle,
      ]}
    >
      {children}
    </View>
  );
};
