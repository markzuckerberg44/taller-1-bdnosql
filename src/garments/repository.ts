import { getDatabase } from "@/database";
import { Garment, CreateGarmentPayload, UpdateGarmentPayload } from "./types";

const PREFIX = "garment:";
const INDEX_KEY = "garments:index";

function generateId(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 9);
  return `${timestamp}-${random}`;
}

async function getIndex(): Promise<string[]> {
  const db = getDatabase();
  try {
    const data = await db.get(INDEX_KEY);
    const ids = JSON.parse(data);
    return ids;
  } catch (error) {
    return [];
  }
}

async function saveIndex(ids: string[]): Promise<void> {
  const db = getDatabase();
  await db.put(INDEX_KEY, JSON.stringify(ids));
}

export async function findAll(): Promise<Garment[]> {
  const db = getDatabase();
  const ids = await getIndex();
  let garments: Garment[] = [];

  for (let i = 0; i < ids.length; i++) {
    try {
      const key = PREFIX + ids[i];
      const data = await db.get(key);
      const garment = JSON.parse(data);
      garments.push(garment);
    } catch (error) {
      continue;
    }
  }

  return garments;
}

export async function findById(id: string): Promise<Garment | null> {
  const db = getDatabase();
  try {
    const key = PREFIX + id;
    const data = await db.get(key);
    const garment = JSON.parse(data);
    return garment;
  } catch (error) {
    return null;
  }
}

export async function create(payload: CreateGarmentPayload): Promise<Garment> {
  const db = getDatabase();
  const id = generateId();
  const now = new Date().toISOString();

  const garment: Garment = {
    id: id,
    name: payload.name,
    category: payload.category,
    price: payload.price,
    imageUrl: payload.imageUrl,
    description: payload.description,
    attributes: payload.attributes,
    createdAt: now,
    updatedAt: now,
  };

  const key = PREFIX + id;
  await db.put(key, JSON.stringify(garment));

  const ids = await getIndex();
  ids.push(id);
  await saveIndex(ids);

  return garment;
}

export async function update(id: string, payload: UpdateGarmentPayload): Promise<Garment | null> {
  const db = getDatabase();
  const existing = await findById(id);
  if (existing == null) {
    return null;
  }

  const updated: Garment = {
    id: existing.id,
    name: payload.name !== undefined ? payload.name : existing.name,
    category: payload.category !== undefined ? payload.category : existing.category,
    price: payload.price !== undefined ? payload.price : existing.price,
    imageUrl: payload.imageUrl !== undefined ? payload.imageUrl : existing.imageUrl,
    description: payload.description !== undefined ? payload.description : existing.description,
    attributes: payload.attributes !== undefined ? payload.attributes : existing.attributes,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  const key = PREFIX + id;
  await db.put(key, JSON.stringify(updated));

  return updated;
}

export async function remove(id: string): Promise<boolean> {
  const db = getDatabase();

  const existing = await findById(id);
  if (existing == null) {
    return false;
  }

  const key = PREFIX + id;
  await db.del(key);

  const ids = await getIndex();
  let newIds: string[] = [];
  for (let i = 0; i < ids.length; i++) {
    if (ids[i] !== id) {
      newIds.push(ids[i]);
    }
  }
  await saveIndex(newIds);

  return true;
}
