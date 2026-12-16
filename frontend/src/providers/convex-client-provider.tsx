
import { ClerkProvider, useAuth, SignIn } from "@clerk/clerk-react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { AuthLoading, Authenticated, Unauthenticated, ConvexReactClient } from "convex/react";
import type { PropsWithChildren } from "react";
import { useNavigate } from "react-router-dom";

import { Loading } from "@/components/auth/loading";

const convexUrl = import.meta.env.VITE_CONVEX_URL;
const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
if (!convexUrl || !publishableKey)
  throw new Error("Set VITE_CONVEX_URL and VITE_CLERK_PUBLISHABLE_KEY in frontend/.env");
const convex = new ConvexReactClient(convexUrl);

export const ConvexClientProvider = ({ children }: PropsWithChildren) => {
  const navigate = useNavigate();

  return (
    <ClerkProvider
      publishableKey={publishableKey}
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to, { replace: true })}
    >
      <ConvexProviderWithClerk useAuth={useAuth} client={convex}>
        <AuthLoading>
          <Loading />
        </AuthLoading>

        <Authenticated>
          {children}
        </Authenticated>

        <Unauthenticated>
          <div className="flex items-center justify-center min-h-screen">
            <SignIn routing="hash" />
          </div>
        </Unauthenticated>
      </ConvexProviderWithClerk>
    </ClerkProvider>
  );
};