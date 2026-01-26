declare module "zmp-ui/snackbar-provider" {
  import * as React from "react";

  export interface SnackbarProps {
    children?: React.ReactNode;
    className?: string;
    style?: React.CSSProperties;
    zIndex?: number;
  }

  const SnackbarProvider: React.ComponentType<SnackbarProps>;
  export default SnackbarProvider;
}
