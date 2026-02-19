import { NextRequest, NextResponse } from "next/server";

// T039: API route middleware for JWT verification and CloudKit S2S proxying

export interface AuthenticatedRequest extends NextRequest {
  userId?: string;
  authMethod?: "apple" | "credentials";
}

export async function withAuth(
  request: NextRequest,
  handler: (req: AuthenticatedRequest) => Promise<NextResponse>
): Promise<NextResponse> {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = authHeader.slice(7);

  try {
    // Verify JWT token — uses Auth.js secret
    const { decode } = await import("@auth/core/jwt");
    const decoded = await decode({
      token,
      salt: "authjs.session-token",
      secret: process.env.AUTH_SECRET ?? "",
    });

    if (!decoded?.sub) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const authenticatedReq = request as AuthenticatedRequest;
    authenticatedReq.userId = decoded.sub;
    authenticatedReq.authMethod = decoded.provider as "apple" | "credentials";

    return handler(authenticatedReq);
  } catch {
    return NextResponse.json({ error: "Token verification failed" }, { status: 401 });
  }
}
