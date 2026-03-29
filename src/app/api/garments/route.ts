import { NextResponse } from "next/server";
import { garmentsRepository } from "@/garments";
import type { ApiResponse, Garment, CreateGarmentPayload } from "@/garments";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse<ApiResponse<Garment[]>>> {
  try {
    const garments = await garmentsRepository.findAll();
    return NextResponse.json({ success: true, data: garments });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch garments";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request
): Promise<NextResponse<ApiResponse<Garment>>> {
  try {
    const body: CreateGarmentPayload = await request.json();

    if (!body.name || !body.category || !body.price) {
      return NextResponse.json(
        { success: false, error: "Name, category and price are required" },
        { status: 400 }
      );
    }

    const garment = await garmentsRepository.create(body);
    return NextResponse.json(
      { success: true, data: garment },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create garment";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
