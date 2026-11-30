import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";

export async function requireTeacher() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json(
      { success: false, error: "Debes iniciar sesión como profesor" },
      { status: 401 },
    );
  }

  if (!["ADMIN", "PROFESOR"].includes(session.user.role)) {
    return NextResponse.json(
      { success: false, error: "No tienes permiso para realizar esta acción" },
      { status: 403 },
    );
  }

  return null;
}
