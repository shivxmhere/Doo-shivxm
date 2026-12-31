import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const city = searchParams.get("city") || "Patna";
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");
  const apiKey =
    process.env.OPENWEATHER_API_KEY || searchParams.get("key") || "";

  if (!apiKey) {
    return NextResponse.json({
      ok: true,
      cachedFallback: true,
      city,
      tempC: 24,
      condition: "Clear",
      aqiLabel: "Moderate",
    });
  }

  try {
    const query =
      lat && lon
        ? `lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`
        : `q=${encodeURIComponent(city)}`;
    const url = `https://api.openweathermap.org/data/2.5/weather?${query}&units=metric&appid=${encodeURIComponent(
      apiKey
    )}`;
    const res = await fetch(url, { next: { revalidate: 1800 } });
    if (!res.ok) {
      throw new Error(`OpenWeather ${res.status}`);
    }
    const data = await res.json();
    return NextResponse.json({
      ok: true,
      city: data.name || city,
      tempC: Math.round(data.main?.temp ?? 24),
      condition: data.weather?.[0]?.main || "Clear",
      aqiLabel: "Live",
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        city,
        tempC: 24,
        condition: "Unavailable",
        error: err instanceof Error ? err.message : "Weather error",
      },
      { status: 200 }
    );
  }
}
