import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { garmentsRepository } from "@/garments";
import type { ApiResponse, Garment, UpdateGarmentPayload } from "@/garments";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<"/api/garments/[id]">
): Promise<NextResponse<ApiResponse<Garment>>> {
  try {
    const { id } = await ctx.params;
    const garment = await garmentsRepository.findById(id);

    if (!garment) {
      return NextResponse.json(
        { success: false, error: "Garment not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: garment });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch garment";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  ctx: RouteContext<"/api/garments/[id]">
): Promise<NextResponse<ApiResponse<Garment>>> {
  try {
    const { id } = await ctx.params;
    const body: UpdateGarmentPayload = await request.json();

    const garment = await garmentsRepository.update(id, body);

    if (!garment) {
      return NextResponse.json(
        { success: false, error: "Garment not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: garment });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update garment";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  ctx: RouteContext<"/api/garments/[id]">
): Promise<NextResponse<ApiResponse>> {
  try {
    const { id } = await ctx.params;
    const deleted = await garmentsRepository.remove(id);

    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Garment not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete garment";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
