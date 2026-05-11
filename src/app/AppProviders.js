import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "../modules/auth";

export function AppProviders({ children }) {
  return (
    <BrowserRouter>
      <AuthProvider>{children}</AuthProvider>
    </BrowserRouter>
  );
}
