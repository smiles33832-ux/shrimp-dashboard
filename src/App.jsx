import { useEffect, useState } from "react";

export default function ShrimpFarmDashboard() {
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);

  const LAT = 7.8804;
  const LON = 98.3923;

  const API_KEY = "bf406c72-f08c-4a48-a74c-729a831d997e";

  useEffect(() => {
    loadWeather();
  }, []);

  const loadWeather = async () => {
    try {
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&daily=precipitation_sum,windspeed_10m_max&timezone=Asia%2FBangkok&forecast_days=5`;

      const tideUrl = `https://www.worldtides.info/api/v3?heights&extremes&lat=${LAT}&lon=${LON}&days=5&key=${API_KEY}`;

      const [weatherResponse, tideResponse] = await Promise.all([
        fetch(weatherUrl),
        fetch(tideUrl),
      ]);

      const weatherData = await weatherResponse.json();
      const tideData = await tideResponse.json();

      const daysThai = [
        "อาทิตย์",
        "จันทร์",
        "อังคาร",
        "พุธ",
        "พฤหัส",
        "ศุกร์",
        "เสาร์",
      ];

      const mapped = weatherData.daily.time.map((date, index) => {
        const rain = weatherData.daily.precipitation_sum[index];
        const wind = weatherData.daily.windspeed_10m_max[index];

        const tideExtremes =
          tideData.extremes?.filter((t) =>
            t.date.startsWith(date)
          ) || [];

        const highTide =
          tideExtremes.find((t) => t.type === "High")?.date.slice(11, 16) ||
          "-";

        const lowTide =
          tideExtremes.find((t) => t.type === "Low")?.date.slice(11, 16) ||
          "-";

        let status = "เหมาะสูบน้ำ";

        if (rain > 50) {
          status = "งดสูบน้ำ";
        } else if (wind > 25) {
          status = "ระวังตะกอน";
        }

        return {
          day: daysThai[new Date(date).getDay()],
          rain,
          wind,
          highTide,
          lowTide,
          status,
        };
      });

      setForecast(mapped);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "เหมาะสูบน้ำ":
        return "bg-green-100 text-green-700";

      case "งดสูบน้ำ":
        return "bg-red-100 text-red-700";

      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-800">
            ระบบพยากรณ์อากาศและน้ำขึ้นน้ำลง
          </h1>

          <p className="text-slate-500 mt-2">
            สำหรับวางแผนสูบน้ำเข้าบ่อพักฟาร์มกุ้ง
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-3xl shadow p-6">
            <div className="text-slate-500">ฝนวันนี้</div>

            <div className="text-4xl font-bold mt-2">
              {forecast[0]?.rain ?? "-"} mm
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow p-6">
            <div className="text-slate-500">ความเร็วลม</div>

            <div className="text-4xl font-bold mt-2">
              {forecast[0]?.wind ?? "-"} km/h
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow p-6">
            <div className="text-slate-500">น้ำขึ้นสูงสุด</div>

            <div className="text-4xl font-bold mt-2">
              {forecast[0]?.highTide ?? "-"}
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow p-6">
            <div className="text-slate-500">คำแนะนำ</div>

            <div className="text-2xl font-bold text-green-600 mt-3">
              {forecast[0]?.status ?? "-"}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow overflow-hidden">
          <div className="p-6 border-b">
            <h2 className="text-2xl font-bold text-slate-800">
              พยากรณ์ล่วงหน้า 5 วัน
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="p-4">วัน</th>
                  <th className="p-4">ฝน (mm)</th>
                  <th className="p-4">ลม (km/h)</th>
                  <th className="p-4">น้ำขึ้น</th>
                  <th className="p-4">น้ำลง</th>
                  <th className="p-4">สถานะ</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="p-6 text-center text-slate-500"
                    >
                      กำลังโหลดข้อมูล...
                    </td>
                  </tr>
                ) : (
                  forecast.map((item, index) => (
                    <tr
                      key={index}
                      className="border-t hover:bg-slate-50 transition"
                    >
                      <td className="p-4 font-medium">{item.day}</td>

                      <td className="p-4">{item.rain}</td>

                      <td className="p-4">{item.wind}</td>

                      <td className="p-4">{item.highTide}</td>

                      <td className="p-4">{item.lowTide}</td>

                      <td className="p-4">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                            item.status
                          )}`}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}