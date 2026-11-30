import { timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const adminCode = process.env.ADMIN_REGISTRATION_CODE?.trim();

  if (!adminCode) {
    console.error("ADMIN_REGISTRATION_CODE no está configurado");
    return NextResponse.json(
      { success: false, error: "El registro de profesores no está habilitado" },
      { status: 503 },
    );
  }

  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Datos de registro no válidos" },
        { status: 400 },
      );
    }

    const {
      nombres,
      apellidos,
      cedula,
      email,
      password,
      adminCode: submittedCode,
      verifyOnly,
    } = body as Record<string, unknown>;

    if (typeof submittedCode !== "string") {
      return NextResponse.json(
        { success: false, error: "Ingresa el código de administrador" },
        { status: 400 },
      );
    }

    const codeBuffer = Buffer.from(adminCode);
    const submittedBuffer = Buffer.from(submittedCode.trim());
    const validCode =
      codeBuffer.length === submittedBuffer.length &&
      timingSafeEqual(codeBuffer, submittedBuffer);

    if (!validCode) {
      return NextResponse.json(
        { success: false, error: "El código de administrador es incorrecto" },
        { status: 403 },
      );
    }

    if (verifyOnly === true) {
      return NextResponse.json({ success: true });
    }

    if (
      typeof nombres !== "string" ||
      typeof apellidos !== "string" ||
      typeof cedula !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return NextResponse.json(
        { success: false, error: "Completa todos los campos" },
        { status: 400 },
      );
    }

    const cleanNombres = nombres.trim();
    const cleanApellidos = apellidos.trim();
    const cleanCedula = cedula.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (
      cleanNombres.length < 2 ||
      cleanApellidos.length < 2 ||
      cleanCedula.length < 3 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
      password.length < 8
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Revisa los datos: la contraseña debe tener al menos 8 caracteres",
        },
        { status: 400 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await prisma.usuario.create({
      data: {
        email: cleanEmail,
        password: hashedPassword,
        nombres: cleanNombres,
        apellidos: cleanApellidos,
        cedula: cleanCedula,
        rol: {
          connectOrCreate: {
            where: { rol: "PROFESOR" },
            create: {
              rol: "PROFESOR",
              descripcion: "Profesor con permisos para publicar y editar",
            },
          },
        },
      },
      select: { id: true },
    });

    return NextResponse.json(
      {
        success: true,
        userId: user.id,
        message: "Cuenta de profesor creada exitosamente.",
      },
      { status: 201 },
    );
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { success: false, error: "El correo o la cédula ya están registrados" },
        { status: 409 },
      );
    }

    console.error("Error al registrar profesor:", error);
    return NextResponse.json(
      { success: false, error: "No se pudo completar el registro" },
      { status: 500 },
    );
  }
}
