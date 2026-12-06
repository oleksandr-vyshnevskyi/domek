import type { ListingSeed } from "./seed-data";

const photo = (id: string) => `https://images.unsplash.com/photo-${id}?w=1600&q=80&auto=format&fit=crop`;

const HOUSE_EXTERIORS = [
  "1600585154340-be6161a56a0c",
  "1449844908441-8829872d2607",
  "1542718610-a1d656d1884c",
  "1510798831971-661eb04b3739",
  "1518780664697-55e3ad937233",
  "1475855581690-80accde3ae2b",
  "1600566753190-17f0baa2a6c3",
  "1568605114967-8130f3a36994",
];

const LIVING_ROOMS = [
  "1522708323590-d24dbb6b0267",
  "1502672260266-1c1ef2d93688",
  "1560448204-e02f11c3d0e2",
  "1493809842364-78817add7ffb",
  "1586023492125-27b2c045efd7",
  "1554995207-c18c203602cb",
  "1600210492486-724fe5c67fb0",
  "1600607687939-ce8a6c25118c",
  "1774311237295-a65a4c1ff38a",
  "1780427670049-43aa7921e3f0",
  "1772475385317-09f9ef320474",
  "1772797583328-f83bc3f94f80",
  "1759238136859-b6fe007fe126",
  "1505691938895-1758d7feb511",
];

const BEDROOMS = ["1522771739844-6a9f6d5f14af", "1560185893-a55cbc8c57e8", "1595526114035-0d45ed16cfbf"];

const KITCHENS = ["1484154218962-a197022b5858", "1560185007-cde436f6a4d0", "1502005229762-cf1b2da7c5d6"];

const STUDIOS = ["1513694203232-719a280e022f", "1522708323590-d24dbb6b0267", "1554995207-c18c203602cb"];

const at = <T>(list: T[], index: number) => list[index % list.length];

export function pickImages(type: ListingSeed["type"], index: number): string[] {
  const living = at(LIVING_ROOMS, index);
  const bedroom = at(BEDROOMS, index);
  const kitchen = at(KITCHENS, index);

  if (type === "HOUSE") return [at(HOUSE_EXTERIORS, index), living, bedroom, kitchen].map(photo);
  if (type === "STUDIO") return [at(STUDIOS, index), kitchen, bedroom].map(photo);
  return [living, bedroom, kitchen, at(LIVING_ROOMS, index + 7)].map(photo);
}
