import { PrismaClient, Prisma } from "@prisma/client";

const prisma = new PrismaClient();

// Curated seed of current, mutually-compatible parts. Prices are approximate
// INR (₹) whole rupees. perfScore is relative WITHIN a category (0-100).
// This is intentionally a strong starter set (~60 parts) — enough to build
// great machines across every budget and use case. Swap in a live price feed later.

type Seed = {
  slug: string;
  category: string;
  brand: string;
  name: string;
  price: number;
  perfScore: number;
  aesthetic?: string;
  socket?: string;
  formFactor?: string;
  memoryType?: string;
  powerDraw?: number;
  wattage?: number;
  lengthMm?: number;
  heightMm?: number;
  capacityGb?: number;
  speedMhz?: number;
  iface?: string;
  pcieGen?: number;
  tdpRating?: number;
  specs?: Record<string, unknown>;
};

const COMPONENTS: Seed[] = [
  // ---------------- CPUs ----------------
  { slug: "ryzen-5-5600", category: "cpu", brand: "AMD", name: "Ryzen 5 5600", price: 11500, perfScore: 45, socket: "AM4", powerDraw: 65, specs: { cores: 6, threads: 12, baseClockGhz: 3.5, boostClockGhz: 4.4, integratedGraphics: false, memoryTypeSupport: ["DDR4"] } },
  { slug: "ryzen-5-7600", category: "cpu", brand: "AMD", name: "Ryzen 5 7600", price: 18000, perfScore: 62, socket: "AM5", powerDraw: 65, specs: { cores: 6, threads: 12, baseClockGhz: 3.8, boostClockGhz: 5.1, integratedGraphics: true, memoryTypeSupport: ["DDR5"] } },
  { slug: "ryzen-7-7700", category: "cpu", brand: "AMD", name: "Ryzen 7 7700", price: 26000, perfScore: 72, socket: "AM5", powerDraw: 65, specs: { cores: 8, threads: 16, baseClockGhz: 3.8, boostClockGhz: 5.3, integratedGraphics: true, memoryTypeSupport: ["DDR5"] } },
  { slug: "ryzen-7-7800x3d", category: "cpu", brand: "AMD", name: "Ryzen 7 7800X3D", price: 34000, perfScore: 85, socket: "AM5", powerDraw: 120, specs: { cores: 8, threads: 16, baseClockGhz: 4.2, boostClockGhz: 5.0, integratedGraphics: true, memoryTypeSupport: ["DDR5"], note: "Best-in-class gaming CPU (3D V-Cache)" } },
  { slug: "ryzen-9-7900", category: "cpu", brand: "AMD", name: "Ryzen 9 7900", price: 35000, perfScore: 84, socket: "AM5", powerDraw: 65, specs: { cores: 12, threads: 24, baseClockGhz: 3.7, boostClockGhz: 5.4, integratedGraphics: true, memoryTypeSupport: ["DDR5"] } },
  { slug: "ryzen-9-7950x", category: "cpu", brand: "AMD", name: "Ryzen 9 7950X", price: 52000, perfScore: 95, socket: "AM5", powerDraw: 170, specs: { cores: 16, threads: 32, baseClockGhz: 4.5, boostClockGhz: 5.7, integratedGraphics: true, memoryTypeSupport: ["DDR5"] } },
  { slug: "intel-i5-13400f", category: "cpu", brand: "Intel", name: "Core i5-13400F", price: 16000, perfScore: 58, socket: "LGA1700", powerDraw: 65, specs: { cores: 10, threads: 16, baseClockGhz: 2.5, boostClockGhz: 4.6, integratedGraphics: false, memoryTypeSupport: ["DDR5", "DDR4"] } },
  { slug: "intel-i5-14600k", category: "cpu", brand: "Intel", name: "Core i5-14600K", price: 27000, perfScore: 75, socket: "LGA1700", powerDraw: 125, specs: { cores: 14, threads: 20, baseClockGhz: 3.5, boostClockGhz: 5.3, integratedGraphics: true, memoryTypeSupport: ["DDR5", "DDR4"] } },
  { slug: "intel-i7-14700k", category: "cpu", brand: "Intel", name: "Core i7-14700K", price: 38000, perfScore: 87, socket: "LGA1700", powerDraw: 125, specs: { cores: 20, threads: 28, baseClockGhz: 3.4, boostClockGhz: 5.6, integratedGraphics: true, memoryTypeSupport: ["DDR5", "DDR4"] } },
  { slug: "intel-i9-14900k", category: "cpu", brand: "Intel", name: "Core i9-14900K", price: 52000, perfScore: 97, socket: "LGA1700", powerDraw: 125, specs: { cores: 24, threads: 32, baseClockGhz: 3.2, boostClockGhz: 6.0, integratedGraphics: true, memoryTypeSupport: ["DDR5", "DDR4"] } },

  // ---------------- Motherboards ----------------
  { slug: "msi-b550m-pro-vdh", category: "motherboard", brand: "MSI", name: "B550M PRO-VDH WiFi", price: 9000, perfScore: 50, socket: "AM4", formFactor: "mATX", memoryType: "DDR4", specs: { memorySlots: 4, maxMemoryGb: 128, m2Slots: 2, chipset: "B550", pcieGen: 4 } },
  { slug: "gigabyte-b650m-ds3h", category: "motherboard", brand: "Gigabyte", name: "B650M DS3H", price: 14000, perfScore: 55, socket: "AM5", formFactor: "mATX", memoryType: "DDR5", specs: { memorySlots: 4, maxMemoryGb: 128, m2Slots: 2, chipset: "B650", pcieGen: 4 } },
  { slug: "msi-b650-gaming-plus", category: "motherboard", brand: "MSI", name: "B650 Gaming Plus WiFi", price: 18500, perfScore: 65, socket: "AM5", formFactor: "ATX", memoryType: "DDR5", specs: { memorySlots: 4, maxMemoryGb: 192, m2Slots: 2, chipset: "B650", pcieGen: 4 } },
  { slug: "asus-x670e-strix-e", category: "motherboard", brand: "ASUS", name: "ROG Strix X670E-E Gaming", price: 38000, perfScore: 85, socket: "AM5", formFactor: "ATX", memoryType: "DDR5", specs: { memorySlots: 4, maxMemoryGb: 192, m2Slots: 4, chipset: "X670E", pcieGen: 5 } },
  { slug: "msi-pro-b760m-a", category: "motherboard", brand: "MSI", name: "PRO B760M-A DDR5", price: 13500, perfScore: 55, socket: "LGA1700", formFactor: "mATX", memoryType: "DDR5", specs: { memorySlots: 4, maxMemoryGb: 128, m2Slots: 2, chipset: "B760", pcieGen: 4 } },
  { slug: "asus-tuf-b760-plus", category: "motherboard", brand: "ASUS", name: "TUF Gaming B760-PLUS WiFi D5", price: 19000, perfScore: 65, socket: "LGA1700", formFactor: "ATX", memoryType: "DDR5", specs: { memorySlots: 4, maxMemoryGb: 192, m2Slots: 3, chipset: "B760", pcieGen: 4 } },
  { slug: "msi-z790-tomahawk", category: "motherboard", brand: "MSI", name: "MAG Z790 Tomahawk WiFi", price: 32000, perfScore: 82, socket: "LGA1700", formFactor: "ATX", memoryType: "DDR5", specs: { memorySlots: 4, maxMemoryGb: 192, m2Slots: 4, chipset: "Z790", pcieGen: 5 } },

  // ---------------- RAM ----------------
  { slug: "corsair-lpx-16-ddr4", category: "ram", brand: "Corsair", name: "Vengeance LPX 16GB (2x8) DDR4-3200", price: 3200, perfScore: 45, memoryType: "DDR4", capacityGb: 16, speedMhz: 3200, specs: { modules: "2x8GB" } },
  { slug: "corsair-lpx-32-ddr4", category: "ram", brand: "Corsair", name: "Vengeance LPX 32GB (2x16) DDR4-3600", price: 6500, perfScore: 55, memoryType: "DDR4", capacityGb: 32, speedMhz: 3600, specs: { modules: "2x16GB" } },
  { slug: "corsair-veng-16-ddr5", category: "ram", brand: "Corsair", name: "Vengeance 16GB (2x8) DDR5-5600", price: 4800, perfScore: 60, memoryType: "DDR5", capacityGb: 16, speedMhz: 5600, specs: { modules: "2x8GB" } },
  { slug: "corsair-veng-32-ddr5", category: "ram", brand: "Corsair", name: "Vengeance 32GB (2x16) DDR5-6000", price: 8800, perfScore: 72, memoryType: "DDR5", capacityGb: 32, speedMhz: 6000, specs: { modules: "2x16GB" } },
  { slug: "gskill-tz5-32-ddr5", category: "ram", brand: "G.Skill", name: "Trident Z5 RGB 32GB (2x16) DDR5-6000", price: 9500, perfScore: 75, aesthetic: "rgb", memoryType: "DDR5", capacityGb: 32, speedMhz: 6000, specs: { modules: "2x16GB" } },
  { slug: "gskill-tz5-64-ddr5", category: "ram", brand: "G.Skill", name: "Trident Z5 RGB 64GB (2x32) DDR5-6000", price: 18000, perfScore: 88, aesthetic: "rgb", memoryType: "DDR5", capacityGb: 64, speedMhz: 6000, specs: { modules: "2x32GB" } },

  // ---------------- GPUs ----------------
  { slug: "rx-7600", category: "gpu", brand: "AMD", name: "Radeon RX 7600", price: 22000, perfScore: 52, powerDraw: 165, lengthMm: 190, pcieGen: 4, specs: { vramGb: 8, recommendedPsuW: 450 } },
  { slug: "rtx-4060", category: "gpu", brand: "NVIDIA", name: "GeForce RTX 4060", price: 27000, perfScore: 55, powerDraw: 115, lengthMm: 245, pcieGen: 4, specs: { vramGb: 8, recommendedPsuW: 450 } },
  { slug: "rtx-4060-ti", category: "gpu", brand: "NVIDIA", name: "GeForce RTX 4060 Ti", price: 35000, perfScore: 63, powerDraw: 160, lengthMm: 245, pcieGen: 4, specs: { vramGb: 8, recommendedPsuW: 550 } },
  { slug: "rx-7800-xt", category: "gpu", brand: "AMD", name: "Radeon RX 7800 XT", price: 47000, perfScore: 78, powerDraw: 263, lengthMm: 267, pcieGen: 4, specs: { vramGb: 16, recommendedPsuW: 700 } },
  { slug: "rtx-4070-super", category: "gpu", brand: "NVIDIA", name: "GeForce RTX 4070 SUPER", price: 52000, perfScore: 76, powerDraw: 220, lengthMm: 285, pcieGen: 4, specs: { vramGb: 12, recommendedPsuW: 650 } },
  { slug: "rtx-4070-ti-super", category: "gpu", brand: "NVIDIA", name: "GeForce RTX 4070 Ti SUPER", price: 68000, perfScore: 83, powerDraw: 285, lengthMm: 305, pcieGen: 4, specs: { vramGb: 16, recommendedPsuW: 700 } },
  { slug: "rx-7900-xtx", category: "gpu", brand: "AMD", name: "Radeon RX 7900 XTX", price: 92000, perfScore: 92, powerDraw: 355, lengthMm: 287, pcieGen: 4, specs: { vramGb: 24, recommendedPsuW: 800 } },
  { slug: "rtx-4080-super", category: "gpu", brand: "NVIDIA", name: "GeForce RTX 4080 SUPER", price: 98000, perfScore: 90, powerDraw: 320, lengthMm: 310, pcieGen: 4, specs: { vramGb: 16, recommendedPsuW: 750 } },
  { slug: "rtx-4090", category: "gpu", brand: "NVIDIA", name: "GeForce RTX 4090", price: 175000, perfScore: 100, powerDraw: 450, lengthMm: 336, pcieGen: 4, specs: { vramGb: 24, recommendedPsuW: 850 } },

  // ---------------- Storage ----------------
  { slug: "crucial-p3-500", category: "storage", brand: "Crucial", name: "P3 500GB NVMe", price: 3000, perfScore: 45, iface: "NVMe", capacityGb: 500, specs: { readSpeedMbps: 3500 } },
  { slug: "kingston-nv2-1tb", category: "storage", brand: "Kingston", name: "NV2 1TB NVMe", price: 5000, perfScore: 55, iface: "NVMe", capacityGb: 1000, specs: { readSpeedMbps: 3500 } },
  { slug: "wd-sn770-1tb", category: "storage", brand: "WD", name: "Black SN770 1TB NVMe", price: 6000, perfScore: 65, iface: "NVMe", capacityGb: 1000, specs: { readSpeedMbps: 5150 } },
  { slug: "samsung-990-pro-1tb", category: "storage", brand: "Samsung", name: "990 Pro 1TB NVMe", price: 8500, perfScore: 80, iface: "NVMe", capacityGb: 1000, specs: { readSpeedMbps: 7450 } },
  { slug: "samsung-990-pro-2tb", category: "storage", brand: "Samsung", name: "990 Pro 2TB NVMe", price: 14000, perfScore: 90, iface: "NVMe", capacityGb: 2000, specs: { readSpeedMbps: 7450 } },
  { slug: "crucial-mx500-1tb", category: "storage", brand: "Crucial", name: "MX500 1TB SATA SSD", price: 5500, perfScore: 40, iface: "SATA", capacityGb: 1000, specs: { readSpeedMbps: 560 } },

  // ---------------- PSUs ----------------
  { slug: "corsair-cv550", category: "psu", brand: "Corsair", name: "CV550 550W 80+ Bronze", price: 3800, perfScore: 40, wattage: 550, formFactor: "ATX", specs: { efficiency: "80+ Bronze", modular: "No" } },
  { slug: "corsair-rm650", category: "psu", brand: "Corsair", name: "RM650 650W 80+ Gold", price: 7500, perfScore: 65, wattage: 650, formFactor: "ATX", specs: { efficiency: "80+ Gold", modular: "Full" } },
  { slug: "corsair-rm750", category: "psu", brand: "Corsair", name: "RM750 750W 80+ Gold", price: 8800, perfScore: 72, wattage: 750, formFactor: "ATX", specs: { efficiency: "80+ Gold", modular: "Full" } },
  { slug: "corsair-rm850", category: "psu", brand: "Corsair", name: "RM850 850W 80+ Gold", price: 10500, perfScore: 80, wattage: 850, formFactor: "ATX", specs: { efficiency: "80+ Gold", modular: "Full" } },
  { slug: "corsair-rm1000", category: "psu", brand: "Corsair", name: "RM1000 1000W 80+ Gold", price: 14000, perfScore: 88, wattage: 1000, formFactor: "ATX", specs: { efficiency: "80+ Gold", modular: "Full" } },
  { slug: "corsair-hx1200", category: "psu", brand: "Corsair", name: "HX1200 1200W 80+ Platinum", price: 19000, perfScore: 95, wattage: 1200, formFactor: "ATX", specs: { efficiency: "80+ Platinum", modular: "Full" } },

  // ---------------- Cases ----------------
  { slug: "cm-nr200", category: "case", brand: "Cooler Master", name: "MasterBox NR200", price: 7000, perfScore: 60, aesthetic: "black", formFactor: "ITX", specs: { formFactorSupport: ["ITX"], maxGpuLengthMm: 330, maxCoolerHeightMm: 155 } },
  { slug: "montech-air-903", category: "case", brand: "Montech", name: "Air 903 Base", price: 5500, perfScore: 55, aesthetic: "rgb", formFactor: "ATX", specs: { formFactorSupport: ["ATX", "mATX", "ITX"], maxGpuLengthMm: 400, maxCoolerHeightMm: 175, includedFans: 4 } },
  { slug: "nzxt-h5-flow-white", category: "case", brand: "NZXT", name: "H5 Flow (White)", price: 8500, perfScore: 65, aesthetic: "white", formFactor: "ATX", specs: { formFactorSupport: ["ATX", "mATX", "ITX"], maxGpuLengthMm: 365, maxCoolerHeightMm: 165 } },
  { slug: "lianli-lancool-216", category: "case", brand: "Lian Li", name: "Lancool 216", price: 9000, perfScore: 68, aesthetic: "black", formFactor: "ATX", specs: { formFactorSupport: ["ATX", "mATX", "ITX"], maxGpuLengthMm: 392, maxCoolerHeightMm: 180 } },
  { slug: "fractal-north", category: "case", brand: "Fractal", name: "North", price: 12000, perfScore: 72, aesthetic: "neutral", formFactor: "ATX", specs: { formFactorSupport: ["ATX", "mATX", "ITX"], maxGpuLengthMm: 355, maxCoolerHeightMm: 170, style: "wood-front" } },
  { slug: "lianli-o11-evo-white", category: "case", brand: "Lian Li", name: "O11 Dynamic EVO (White)", price: 14000, perfScore: 78, aesthetic: "white", formFactor: "ATX", specs: { formFactorSupport: ["ATX", "mATX", "ITX"], maxGpuLengthMm: 420, maxCoolerHeightMm: 167 } },

  // ---------------- Coolers ---------------- (AIO heightMm kept low: radiator mounts to case)
  { slug: "deepcool-ak400", category: "cooler", brand: "DeepCool", name: "AK400", price: 2800, perfScore: 50, heightMm: 155, tdpRating: 220, specs: { socketSupport: ["AM5", "AM4", "LGA1700"], coolerType: "Air" } },
  { slug: "thermalright-pa120", category: "cooler", brand: "Thermalright", name: "Peerless Assassin 120 SE", price: 3500, perfScore: 65, heightMm: 155, tdpRating: 245, specs: { socketSupport: ["AM5", "AM4", "LGA1700"], coolerType: "Air" } },
  { slug: "deepcool-ag620", category: "cooler", brand: "DeepCool", name: "AG620", price: 4500, perfScore: 70, heightMm: 157, tdpRating: 260, specs: { socketSupport: ["AM5", "AM4", "LGA1700"], coolerType: "Air" } },
  { slug: "arctic-lf3-240", category: "cooler", brand: "Arctic", name: "Liquid Freezer III 240", price: 9000, perfScore: 80, heightMm: 55, tdpRating: 300, specs: { socketSupport: ["AM5", "AM4", "LGA1700"], coolerType: "AIO", radiatorMm: 240 } },
  { slug: "nzxt-kraken-240", category: "cooler", brand: "NZXT", name: "Kraken 240 RGB", price: 13000, perfScore: 82, aesthetic: "rgb", heightMm: 55, tdpRating: 280, specs: { socketSupport: ["AM5", "AM4", "LGA1700"], coolerType: "AIO", radiatorMm: 240 } },
  { slug: "arctic-lf3-360", category: "cooler", brand: "Arctic", name: "Liquid Freezer III 360", price: 12000, perfScore: 90, heightMm: 55, tdpRating: 350, specs: { socketSupport: ["AM5", "AM4", "LGA1700"], coolerType: "AIO", radiatorMm: 360 } },

  // ============================ EXPANSION BATCH ============================
  // ---- more CPUs (AM4, AM5 Zen4/Zen5, Intel 12/13/14th, Core Ultra 200) ----
  { slug: "ryzen-5-5500", category: "cpu", brand: "AMD", name: "Ryzen 5 5500", price: 8500, perfScore: 40, socket: "AM4", powerDraw: 65, specs: { cores: 6, threads: 12, boostClockGhz: 4.2, integratedGraphics: false, memoryTypeSupport: ["DDR4"] } },
  { slug: "ryzen-5-5600x", category: "cpu", brand: "AMD", name: "Ryzen 5 5600X", price: 13000, perfScore: 48, socket: "AM4", powerDraw: 65, specs: { cores: 6, threads: 12, boostClockGhz: 4.6, integratedGraphics: false, memoryTypeSupport: ["DDR4"] } },
  { slug: "ryzen-7-5700x", category: "cpu", brand: "AMD", name: "Ryzen 7 5700X", price: 16000, perfScore: 58, socket: "AM4", powerDraw: 65, specs: { cores: 8, threads: 16, boostClockGhz: 4.6, integratedGraphics: false, memoryTypeSupport: ["DDR4"] } },
  { slug: "ryzen-7-5800x3d", category: "cpu", brand: "AMD", name: "Ryzen 7 5800X3D", price: 28000, perfScore: 74, socket: "AM4", powerDraw: 105, specs: { cores: 8, threads: 16, boostClockGhz: 4.5, integratedGraphics: false, memoryTypeSupport: ["DDR4"], note: "Last-gen AM4 gaming champ" } },
  { slug: "ryzen-9-5900x", category: "cpu", brand: "AMD", name: "Ryzen 9 5900X", price: 24000, perfScore: 76, socket: "AM4", powerDraw: 105, specs: { cores: 12, threads: 24, boostClockGhz: 4.8, integratedGraphics: false, memoryTypeSupport: ["DDR4"] } },
  { slug: "ryzen-5-7600x", category: "cpu", brand: "AMD", name: "Ryzen 5 7600X", price: 21000, perfScore: 65, socket: "AM5", powerDraw: 105, specs: { cores: 6, threads: 12, boostClockGhz: 5.3, integratedGraphics: true, memoryTypeSupport: ["DDR5"] } },
  { slug: "ryzen-7-7700x", category: "cpu", brand: "AMD", name: "Ryzen 7 7700X", price: 29000, perfScore: 75, socket: "AM5", powerDraw: 105, specs: { cores: 8, threads: 16, boostClockGhz: 5.4, integratedGraphics: true, memoryTypeSupport: ["DDR5"] } },
  { slug: "ryzen-9-7900x", category: "cpu", brand: "AMD", name: "Ryzen 9 7900X", price: 42000, perfScore: 88, socket: "AM5", powerDraw: 170, specs: { cores: 12, threads: 24, boostClockGhz: 5.6, integratedGraphics: true, memoryTypeSupport: ["DDR5"] } },
  { slug: "ryzen-9-7950x3d", category: "cpu", brand: "AMD", name: "Ryzen 9 7950X3D", price: 58000, perfScore: 96, socket: "AM5", powerDraw: 120, specs: { cores: 16, threads: 32, boostClockGhz: 5.7, integratedGraphics: true, memoryTypeSupport: ["DDR5"] } },
  { slug: "ryzen-5-9600x", category: "cpu", brand: "AMD", name: "Ryzen 5 9600X", price: 25000, perfScore: 68, socket: "AM5", powerDraw: 65, specs: { cores: 6, threads: 12, boostClockGhz: 5.4, integratedGraphics: true, memoryTypeSupport: ["DDR5"] } },
  { slug: "ryzen-7-9700x", category: "cpu", brand: "AMD", name: "Ryzen 7 9700X", price: 34000, perfScore: 78, socket: "AM5", powerDraw: 65, specs: { cores: 8, threads: 16, boostClockGhz: 5.5, integratedGraphics: true, memoryTypeSupport: ["DDR5"] } },
  { slug: "ryzen-7-9800x3d", category: "cpu", brand: "AMD", name: "Ryzen 7 9800X3D", price: 45000, perfScore: 92, socket: "AM5", powerDraw: 120, specs: { cores: 8, threads: 16, boostClockGhz: 5.2, integratedGraphics: true, memoryTypeSupport: ["DDR5"], note: "Fastest gaming CPU" } },
  { slug: "ryzen-9-9900x", category: "cpu", brand: "AMD", name: "Ryzen 9 9900X", price: 45000, perfScore: 90, socket: "AM5", powerDraw: 120, specs: { cores: 12, threads: 24, boostClockGhz: 5.6, integratedGraphics: true, memoryTypeSupport: ["DDR5"] } },
  { slug: "ryzen-9-9950x", category: "cpu", brand: "AMD", name: "Ryzen 9 9950X", price: 60000, perfScore: 99, socket: "AM5", powerDraw: 170, specs: { cores: 16, threads: 32, boostClockGhz: 5.7, integratedGraphics: true, memoryTypeSupport: ["DDR5"] } },
  { slug: "intel-i3-12100f", category: "cpu", brand: "Intel", name: "Core i3-12100F", price: 8000, perfScore: 40, socket: "LGA1700", powerDraw: 58, specs: { cores: 4, threads: 8, boostClockGhz: 4.3, integratedGraphics: false, memoryTypeSupport: ["DDR5", "DDR4"] } },
  { slug: "intel-i5-12400f", category: "cpu", brand: "Intel", name: "Core i5-12400F", price: 12000, perfScore: 52, socket: "LGA1700", powerDraw: 65, specs: { cores: 6, threads: 12, boostClockGhz: 4.4, integratedGraphics: false, memoryTypeSupport: ["DDR5", "DDR4"] } },
  { slug: "intel-i5-12600k", category: "cpu", brand: "Intel", name: "Core i5-12600K", price: 18000, perfScore: 64, socket: "LGA1700", powerDraw: 125, specs: { cores: 10, threads: 16, boostClockGhz: 4.9, integratedGraphics: true, memoryTypeSupport: ["DDR5", "DDR4"] } },
  { slug: "intel-i5-13600k", category: "cpu", brand: "Intel", name: "Core i5-13600K", price: 24000, perfScore: 78, socket: "LGA1700", powerDraw: 125, specs: { cores: 14, threads: 20, boostClockGhz: 5.1, integratedGraphics: true, memoryTypeSupport: ["DDR5", "DDR4"] } },
  { slug: "intel-i7-13700k", category: "cpu", brand: "Intel", name: "Core i7-13700K", price: 33000, perfScore: 84, socket: "LGA1700", powerDraw: 125, specs: { cores: 16, threads: 24, boostClockGhz: 5.4, integratedGraphics: true, memoryTypeSupport: ["DDR5", "DDR4"] } },
  { slug: "intel-i9-13900k", category: "cpu", brand: "Intel", name: "Core i9-13900K", price: 45000, perfScore: 94, socket: "LGA1700", powerDraw: 125, specs: { cores: 24, threads: 32, boostClockGhz: 5.8, integratedGraphics: true, memoryTypeSupport: ["DDR5", "DDR4"] } },
  { slug: "intel-ultra5-245k", category: "cpu", brand: "Intel", name: "Core Ultra 5 245K", price: 28000, perfScore: 76, socket: "LGA1851", powerDraw: 125, specs: { cores: 14, threads: 14, boostClockGhz: 5.2, integratedGraphics: true, memoryTypeSupport: ["DDR5"] } },
  { slug: "intel-ultra7-265k", category: "cpu", brand: "Intel", name: "Core Ultra 7 265K", price: 38000, perfScore: 86, socket: "LGA1851", powerDraw: 125, specs: { cores: 20, threads: 20, boostClockGhz: 5.5, integratedGraphics: true, memoryTypeSupport: ["DDR5"] } },
  { slug: "intel-ultra9-285k", category: "cpu", brand: "Intel", name: "Core Ultra 9 285K", price: 55000, perfScore: 96, socket: "LGA1851", powerDraw: 125, specs: { cores: 24, threads: 24, boostClockGhz: 5.7, integratedGraphics: true, memoryTypeSupport: ["DDR5"] } },

  // ---- more motherboards (AM4, AM5, LGA1700, LGA1851) ----
  { slug: "asrock-b450m-pro4", category: "motherboard", brand: "ASRock", name: "B450M Pro4", price: 6500, perfScore: 42, socket: "AM4", formFactor: "mATX", memoryType: "DDR4", specs: { memorySlots: 4, maxMemoryGb: 128, m2Slots: 2, chipset: "B450", pcieGen: 3 } },
  { slug: "gigabyte-b550-aorus-elite", category: "motherboard", brand: "Gigabyte", name: "B550 AORUS Elite AX V2", price: 13000, perfScore: 58, socket: "AM4", formFactor: "ATX", memoryType: "DDR4", specs: { memorySlots: 4, maxMemoryGb: 128, m2Slots: 2, chipset: "B550", pcieGen: 4 } },
  { slug: "asus-x570-e", category: "motherboard", brand: "ASUS", name: "ROG Strix X570-E Gaming", price: 28000, perfScore: 72, socket: "AM4", formFactor: "ATX", memoryType: "DDR4", specs: { memorySlots: 4, maxMemoryGb: 128, m2Slots: 2, chipset: "X570", pcieGen: 4 } },
  { slug: "asrock-a620m-hdv", category: "motherboard", brand: "ASRock", name: "A620M-HDV/M.2", price: 8500, perfScore: 45, socket: "AM5", formFactor: "mATX", memoryType: "DDR5", specs: { memorySlots: 2, maxMemoryGb: 96, m2Slots: 1, chipset: "A620", pcieGen: 4 } },
  { slug: "asus-tuf-b650-plus", category: "motherboard", brand: "ASUS", name: "TUF Gaming B650-Plus WiFi", price: 22000, perfScore: 68, socket: "AM5", formFactor: "ATX", memoryType: "DDR5", specs: { memorySlots: 4, maxMemoryGb: 192, m2Slots: 3, chipset: "B650", pcieGen: 4 } },
  { slug: "msi-b650-tomahawk", category: "motherboard", brand: "MSI", name: "MAG B650 Tomahawk WiFi", price: 24000, perfScore: 70, socket: "AM5", formFactor: "ATX", memoryType: "DDR5", specs: { memorySlots: 4, maxMemoryGb: 192, m2Slots: 3, chipset: "B650", pcieGen: 4 } },
  { slug: "gigabyte-x670-aorus-elite", category: "motherboard", brand: "Gigabyte", name: "X670 AORUS Elite AX", price: 30000, perfScore: 80, socket: "AM5", formFactor: "ATX", memoryType: "DDR5", specs: { memorySlots: 4, maxMemoryGb: 192, m2Slots: 4, chipset: "X670", pcieGen: 5 } },
  { slug: "asrock-h610m-hdv", category: "motherboard", brand: "ASRock", name: "H610M-HDV/M.2", price: 7000, perfScore: 40, socket: "LGA1700", formFactor: "mATX", memoryType: "DDR4", specs: { memorySlots: 2, maxMemoryGb: 64, m2Slots: 1, chipset: "H610", pcieGen: 4 } },
  { slug: "gigabyte-b760m-gaming", category: "motherboard", brand: "Gigabyte", name: "B760M Gaming X DDR5", price: 14000, perfScore: 56, socket: "LGA1700", formFactor: "mATX", memoryType: "DDR5", specs: { memorySlots: 4, maxMemoryGb: 128, m2Slots: 2, chipset: "B760", pcieGen: 4 } },
  { slug: "msi-b760-tomahawk", category: "motherboard", brand: "MSI", name: "MAG B760 Tomahawk WiFi", price: 20000, perfScore: 66, socket: "LGA1700", formFactor: "ATX", memoryType: "DDR5", specs: { memorySlots: 4, maxMemoryGb: 192, m2Slots: 3, chipset: "B760", pcieGen: 5 } },
  { slug: "asus-z790-a", category: "motherboard", brand: "ASUS", name: "ROG Strix Z790-A Gaming WiFi", price: 38000, perfScore: 86, socket: "LGA1700", formFactor: "ATX", memoryType: "DDR5", specs: { memorySlots: 4, maxMemoryGb: 192, m2Slots: 4, chipset: "Z790", pcieGen: 5 } },
  { slug: "msi-pro-b860-p", category: "motherboard", brand: "MSI", name: "PRO B860-P WiFi", price: 22000, perfScore: 68, socket: "LGA1851", formFactor: "ATX", memoryType: "DDR5", specs: { memorySlots: 4, maxMemoryGb: 192, m2Slots: 3, chipset: "B860", pcieGen: 5 } },
  { slug: "asus-prime-z890-p", category: "motherboard", brand: "ASUS", name: "Prime Z890-P WiFi", price: 32000, perfScore: 82, socket: "LGA1851", formFactor: "ATX", memoryType: "DDR5", specs: { memorySlots: 4, maxMemoryGb: 256, m2Slots: 4, chipset: "Z890", pcieGen: 5 } },

  // ---- more RAM (DDR4 & DDR5, 8GB → 96GB) ----
  { slug: "crucial-8-ddr4", category: "ram", brand: "Crucial", name: "8GB (1x8) DDR4-3200", price: 1600, perfScore: 35, memoryType: "DDR4", capacityGb: 8, speedMhz: 3200, specs: { modules: "1x8GB" } },
  { slug: "kingston-fury-16-ddr4", category: "ram", brand: "Kingston", name: "Fury Beast 16GB (2x8) DDR4-3200", price: 3000, perfScore: 46, memoryType: "DDR4", capacityGb: 16, speedMhz: 3200, specs: { modules: "2x8GB" } },
  { slug: "gskill-ripjaws-32-ddr4", category: "ram", brand: "G.Skill", name: "Ripjaws V 32GB (2x16) DDR4-3600", price: 6200, perfScore: 55, memoryType: "DDR4", capacityGb: 32, speedMhz: 3600, specs: { modules: "2x16GB" } },
  { slug: "corsair-veng-64-ddr4", category: "ram", brand: "Corsair", name: "Vengeance LPX 64GB (2x32) DDR4-3200", price: 11000, perfScore: 62, memoryType: "DDR4", capacityGb: 64, speedMhz: 3200, specs: { modules: "2x32GB" } },
  { slug: "kingston-fury-16-ddr5", category: "ram", brand: "Kingston", name: "Fury Beast 16GB (2x8) DDR5-5200", price: 4200, perfScore: 56, memoryType: "DDR5", capacityGb: 16, speedMhz: 5200, specs: { modules: "2x8GB" } },
  { slug: "crucial-pro-32-ddr5", category: "ram", brand: "Crucial", name: "Pro 32GB (2x16) DDR5-5600", price: 8000, perfScore: 68, memoryType: "DDR5", capacityGb: 32, speedMhz: 5600, specs: { modules: "2x16GB" } },
  { slug: "gskill-tz5-32-6400", category: "ram", brand: "G.Skill", name: "Trident Z5 RGB 32GB (2x16) DDR5-6400", price: 11000, perfScore: 78, aesthetic: "rgb", memoryType: "DDR5", capacityGb: 32, speedMhz: 6400, specs: { modules: "2x16GB" } },
  { slug: "corsair-dominator-64-ddr5", category: "ram", brand: "Corsair", name: "Dominator Platinum 64GB (2x32) DDR5-6000", price: 22000, perfScore: 88, aesthetic: "rgb", memoryType: "DDR5", capacityGb: 64, speedMhz: 6000, specs: { modules: "2x32GB" } },
  { slug: "corsair-veng-96-ddr5", category: "ram", brand: "Corsair", name: "Vengeance 96GB (2x48) DDR5-6000", price: 28000, perfScore: 90, memoryType: "DDR5", capacityGb: 96, speedMhz: 6000, specs: { modules: "2x48GB" } },

  // ---- more GPUs (RTX 30/40/50, RX 6000/7000, Arc) ----
  { slug: "rtx-3050", category: "gpu", brand: "NVIDIA", name: "GeForce RTX 3050", price: 18000, perfScore: 40, powerDraw: 130, lengthMm: 200, pcieGen: 4, specs: { vramGb: 8, recommendedPsuW: 450 } },
  { slug: "rtx-3060", category: "gpu", brand: "NVIDIA", name: "GeForce RTX 3060 12GB", price: 25000, perfScore: 50, powerDraw: 170, lengthMm: 242, pcieGen: 4, specs: { vramGb: 12, recommendedPsuW: 550 } },
  { slug: "rtx-3060-ti", category: "gpu", brand: "NVIDIA", name: "GeForce RTX 3060 Ti", price: 30000, perfScore: 58, powerDraw: 200, lengthMm: 242, pcieGen: 4, specs: { vramGb: 8, recommendedPsuW: 600 } },
  { slug: "rtx-3070", category: "gpu", brand: "NVIDIA", name: "GeForce RTX 3070", price: 38000, perfScore: 66, powerDraw: 220, lengthMm: 242, pcieGen: 4, specs: { vramGb: 8, recommendedPsuW: 650 } },
  { slug: "rtx-3080", category: "gpu", brand: "NVIDIA", name: "GeForce RTX 3080 10GB", price: 55000, perfScore: 80, powerDraw: 320, lengthMm: 285, pcieGen: 4, specs: { vramGb: 10, recommendedPsuW: 750 } },
  { slug: "rx-6600", category: "gpu", brand: "AMD", name: "Radeon RX 6600", price: 19000, perfScore: 45, powerDraw: 132, lengthMm: 190, pcieGen: 4, specs: { vramGb: 8, recommendedPsuW: 450 } },
  { slug: "rx-6650-xt", category: "gpu", brand: "AMD", name: "Radeon RX 6650 XT", price: 22000, perfScore: 50, powerDraw: 180, lengthMm: 220, pcieGen: 4, specs: { vramGb: 8, recommendedPsuW: 500 } },
  { slug: "rx-6700-xt", category: "gpu", brand: "AMD", name: "Radeon RX 6700 XT", price: 30000, perfScore: 62, powerDraw: 230, lengthMm: 267, pcieGen: 4, specs: { vramGb: 12, recommendedPsuW: 650 } },
  { slug: "rx-6750-xt", category: "gpu", brand: "AMD", name: "Radeon RX 6750 XT", price: 34000, perfScore: 66, powerDraw: 250, lengthMm: 270, pcieGen: 4, specs: { vramGb: 12, recommendedPsuW: 650 } },
  { slug: "rx-6800-xt", category: "gpu", brand: "AMD", name: "Radeon RX 6800 XT", price: 48000, perfScore: 76, powerDraw: 300, lengthMm: 267, pcieGen: 4, specs: { vramGb: 16, recommendedPsuW: 750 } },
  { slug: "rx-7700-xt", category: "gpu", brand: "AMD", name: "Radeon RX 7700 XT", price: 40000, perfScore: 72, powerDraw: 245, lengthMm: 267, pcieGen: 4, specs: { vramGb: 12, recommendedPsuW: 700 } },
  { slug: "rx-7900-gre", category: "gpu", brand: "AMD", name: "Radeon RX 7900 GRE", price: 55000, perfScore: 80, powerDraw: 260, lengthMm: 276, pcieGen: 4, specs: { vramGb: 16, recommendedPsuW: 700 } },
  { slug: "rx-7900-xt", category: "gpu", brand: "AMD", name: "Radeon RX 7900 XT", price: 75000, perfScore: 86, powerDraw: 315, lengthMm: 276, pcieGen: 4, specs: { vramGb: 20, recommendedPsuW: 750 } },
  { slug: "arc-a750", category: "gpu", brand: "Intel", name: "Arc A750", price: 18000, perfScore: 48, powerDraw: 225, lengthMm: 270, pcieGen: 4, specs: { vramGb: 8, recommendedPsuW: 550 } },
  { slug: "arc-b580", category: "gpu", brand: "Intel", name: "Arc B580", price: 24000, perfScore: 56, powerDraw: 190, lengthMm: 272, pcieGen: 4, specs: { vramGb: 12, recommendedPsuW: 550 } },
  { slug: "rtx-5070", category: "gpu", brand: "NVIDIA", name: "GeForce RTX 5070", price: 55000, perfScore: 82, powerDraw: 250, lengthMm: 300, pcieGen: 5, specs: { vramGb: 12, recommendedPsuW: 650 } },
  { slug: "rtx-5070-ti", category: "gpu", brand: "NVIDIA", name: "GeForce RTX 5070 Ti", price: 75000, perfScore: 88, powerDraw: 300, lengthMm: 300, pcieGen: 5, specs: { vramGb: 16, recommendedPsuW: 750 } },
  { slug: "rtx-5080", category: "gpu", brand: "NVIDIA", name: "GeForce RTX 5080", price: 110000, perfScore: 94, powerDraw: 360, lengthMm: 310, pcieGen: 5, specs: { vramGb: 16, recommendedPsuW: 850 } },
  { slug: "rtx-5090", category: "gpu", brand: "NVIDIA", name: "GeForce RTX 5090", price: 230000, perfScore: 100, powerDraw: 575, lengthMm: 340, pcieGen: 5, specs: { vramGb: 32, recommendedPsuW: 1000 } },

  // ---- more storage (NVMe Gen4/Gen5, SATA SSD, HDD) ----
  { slug: "samsung-980-1tb", category: "storage", brand: "Samsung", name: "980 1TB NVMe", price: 6500, perfScore: 58, iface: "NVMe", capacityGb: 1000, specs: { readSpeedMbps: 3500 } },
  { slug: "crucial-p3plus-1tb", category: "storage", brand: "Crucial", name: "P3 Plus 1TB NVMe", price: 5500, perfScore: 60, iface: "NVMe", capacityGb: 1000, specs: { readSpeedMbps: 4700 } },
  { slug: "kingston-kc3000-2tb", category: "storage", brand: "Kingston", name: "KC3000 2TB NVMe", price: 13000, perfScore: 85, iface: "NVMe", capacityGb: 2000, specs: { readSpeedMbps: 7000 } },
  { slug: "wd-sn850x-2tb", category: "storage", brand: "WD", name: "Black SN850X 2TB NVMe", price: 15000, perfScore: 92, iface: "NVMe", capacityGb: 2000, specs: { readSpeedMbps: 7300 } },
  { slug: "samsung-990-pro-4tb", category: "storage", brand: "Samsung", name: "990 Pro 4TB NVMe", price: 28000, perfScore: 95, iface: "NVMe", capacityGb: 4000, specs: { readSpeedMbps: 7450 } },
  { slug: "crucial-t700-2tb", category: "storage", brand: "Crucial", name: "T700 2TB NVMe Gen5", price: 22000, perfScore: 98, iface: "NVMe", capacityGb: 2000, pcieGen: 5, specs: { readSpeedMbps: 12400 } },
  { slug: "seagate-barracuda-2tb", category: "storage", brand: "Seagate", name: "BarraCuda 2TB HDD", price: 4500, perfScore: 20, iface: "SATA", capacityGb: 2000, specs: { readSpeedMbps: 180, type: "HDD", rpm: 7200 } },
  { slug: "wd-blue-4tb-hdd", category: "storage", brand: "WD", name: "Blue 4TB HDD", price: 7500, perfScore: 22, iface: "SATA", capacityGb: 4000, specs: { readSpeedMbps: 180, type: "HDD", rpm: 5400 } },

  // ---- more PSUs (550W → 1200W, SFX) ----
  { slug: "cm-mwe-650", category: "psu", brand: "Cooler Master", name: "MWE 650 V2 80+ Bronze", price: 4500, perfScore: 50, wattage: 650, formFactor: "ATX", specs: { efficiency: "80+ Bronze", modular: "No" } },
  { slug: "msi-a650bn", category: "psu", brand: "MSI", name: "MAG A650BN 80+ Bronze", price: 4800, perfScore: 50, wattage: 650, formFactor: "ATX", specs: { efficiency: "80+ Bronze", modular: "No" } },
  { slug: "corsair-rm750e", category: "psu", brand: "Corsair", name: "RM750e 80+ Gold", price: 7800, perfScore: 70, wattage: 750, formFactor: "ATX", specs: { efficiency: "80+ Gold", modular: "Full" } },
  { slug: "bequiet-purepower-850", category: "psu", brand: "be quiet!", name: "Pure Power 12 M 850W Gold", price: 11000, perfScore: 80, wattage: 850, formFactor: "ATX", specs: { efficiency: "80+ Gold", modular: "Full" } },
  { slug: "seasonic-focus-850", category: "psu", brand: "Seasonic", name: "Focus GX-850 80+ Gold", price: 12000, perfScore: 82, wattage: 850, formFactor: "ATX", specs: { efficiency: "80+ Gold", modular: "Full" } },
  { slug: "corsair-rm1200x-shift", category: "psu", brand: "Corsair", name: "RM1200x Shift 80+ Gold", price: 18000, perfScore: 92, wattage: 1200, formFactor: "ATX", specs: { efficiency: "80+ Gold", modular: "Full" } },
  { slug: "asus-thor-1000", category: "psu", brand: "ASUS", name: "ROG Thor 1000W Platinum II", price: 25000, perfScore: 96, wattage: 1000, formFactor: "ATX", specs: { efficiency: "80+ Platinum", modular: "Full" } },
  { slug: "corsair-sf750", category: "psu", brand: "Corsair", name: "SF750 80+ Platinum (SFX)", price: 15000, perfScore: 85, wattage: 750, formFactor: "SFX", specs: { efficiency: "80+ Platinum", modular: "Full" } },

  // ---- more cases (budget → premium, ITX → ATX, white/black/rgb) ----
  { slug: "ant-ice-120ag", category: "case", brand: "Ant Esports", name: "ICE-120AG", price: 3000, perfScore: 45, aesthetic: "rgb", formFactor: "ATX", specs: { formFactorSupport: ["ATX", "mATX", "ITX"], maxGpuLengthMm: 330, maxCoolerHeightMm: 160 } },
  { slug: "deepcool-ch510", category: "case", brand: "DeepCool", name: "CH510", price: 6000, perfScore: 60, aesthetic: "black", formFactor: "ATX", specs: { formFactorSupport: ["ATX", "mATX", "ITX"], maxGpuLengthMm: 380, maxCoolerHeightMm: 175 } },
  { slug: "nzxt-h5-flow-black", category: "case", brand: "NZXT", name: "H5 Flow (Black)", price: 8500, perfScore: 65, aesthetic: "black", formFactor: "ATX", specs: { formFactorSupport: ["ATX", "mATX", "ITX"], maxGpuLengthMm: 365, maxCoolerHeightMm: 165 } },
  { slug: "corsair-4000d", category: "case", brand: "Corsair", name: "4000D Airflow", price: 8000, perfScore: 68, aesthetic: "black", formFactor: "ATX", specs: { formFactorSupport: ["ATX", "mATX", "ITX"], maxGpuLengthMm: 360, maxCoolerHeightMm: 170 } },
  { slug: "montech-xr", category: "case", brand: "Montech", name: "XR", price: 6500, perfScore: 58, aesthetic: "black", formFactor: "ATX", specs: { formFactorSupport: ["ATX", "mATX", "ITX"], maxGpuLengthMm: 400, maxCoolerHeightMm: 170 } },
  { slug: "lianli-o11-evo-black", category: "case", brand: "Lian Li", name: "O11 Dynamic EVO (Black)", price: 14000, perfScore: 78, aesthetic: "black", formFactor: "ATX", specs: { formFactorSupport: ["ATX", "mATX", "ITX"], maxGpuLengthMm: 420, maxCoolerHeightMm: 167 } },
  { slug: "hyte-y60", category: "case", brand: "HYTE", name: "Y60 (White)", price: 16000, perfScore: 80, aesthetic: "white", formFactor: "ATX", specs: { formFactorSupport: ["ATX", "mATX", "ITX"], maxGpuLengthMm: 375, maxCoolerHeightMm: 160, style: "panoramic-glass" } },
  { slug: "fractal-meshify-2", category: "case", brand: "Fractal", name: "Meshify 2", price: 13000, perfScore: 76, aesthetic: "black", formFactor: "ATX", specs: { formFactorSupport: ["ATX", "mATX", "ITX"], maxGpuLengthMm: 460, maxCoolerHeightMm: 185 } },
  { slug: "cm-nr200p-max", category: "case", brand: "Cooler Master", name: "NR200P Max (ITX)", price: 18000, perfScore: 72, aesthetic: "black", formFactor: "ITX", specs: { formFactorSupport: ["ITX"], maxGpuLengthMm: 336, maxCoolerHeightMm: 153 } },

  // ---- more coolers (air + AIO; incl. LGA1851 support) ----
  { slug: "amd-wraith-stealth", category: "cooler", brand: "AMD", name: "Wraith Stealth (Stock)", price: 1200, perfScore: 25, heightMm: 70, tdpRating: 90, specs: { socketSupport: ["AM5", "AM4"], coolerType: "Air" } },
  { slug: "deepcool-ag400", category: "cooler", brand: "DeepCool", name: "AG400", price: 2200, perfScore: 48, heightMm: 150, tdpRating: 220, specs: { socketSupport: ["AM5", "AM4", "LGA1700", "LGA1851"], coolerType: "Air" } },
  { slug: "cm-hyper-212", category: "cooler", brand: "Cooler Master", name: "Hyper 212 Black Edition", price: 2500, perfScore: 45, heightMm: 159, tdpRating: 180, specs: { socketSupport: ["AM5", "AM4", "LGA1700", "LGA1851"], coolerType: "Air" } },
  { slug: "noctua-nh-u12s", category: "cooler", brand: "Noctua", name: "NH-U12S redux", price: 4000, perfScore: 62, heightMm: 158, tdpRating: 180, specs: { socketSupport: ["AM5", "AM4", "LGA1700", "LGA1851"], coolerType: "Air" } },
  { slug: "noctua-nh-d15", category: "cooler", brand: "Noctua", name: "NH-D15", price: 8000, perfScore: 78, heightMm: 165, tdpRating: 250, specs: { socketSupport: ["AM5", "AM4", "LGA1700", "LGA1851"], coolerType: "Air" } },
  { slug: "bequiet-dark-rock-pro5", category: "cooler", brand: "be quiet!", name: "Dark Rock Pro 5", price: 9000, perfScore: 80, heightMm: 168, tdpRating: 270, specs: { socketSupport: ["AM5", "AM4", "LGA1700", "LGA1851"], coolerType: "Air" } },
  { slug: "deepcool-ls520", category: "cooler", brand: "DeepCool", name: "LS520 SE", price: 9500, perfScore: 82, aesthetic: "rgb", heightMm: 55, tdpRating: 300, specs: { socketSupport: ["AM5", "AM4", "LGA1700", "LGA1851"], coolerType: "AIO", radiatorMm: 240 } },
  { slug: "corsair-h100i", category: "cooler", brand: "Corsair", name: "iCUE H100i Elite", price: 12000, perfScore: 83, aesthetic: "rgb", heightMm: 55, tdpRating: 300, specs: { socketSupport: ["AM5", "AM4", "LGA1700", "LGA1851"], coolerType: "AIO", radiatorMm: 240 } },
  { slug: "arctic-lf3-280", category: "cooler", brand: "Arctic", name: "Liquid Freezer III 280", price: 10500, perfScore: 86, heightMm: 55, tdpRating: 320, specs: { socketSupport: ["AM5", "AM4", "LGA1700", "LGA1851"], coolerType: "AIO", radiatorMm: 280 } },
  { slug: "nzxt-kraken-360", category: "cooler", brand: "NZXT", name: "Kraken 360 RGB", price: 20000, perfScore: 90, aesthetic: "rgb", heightMm: 55, tdpRating: 350, specs: { socketSupport: ["AM5", "AM4", "LGA1700", "LGA1851"], coolerType: "AIO", radiatorMm: 360 } },
  { slug: "corsair-h150i", category: "cooler", brand: "Corsair", name: "iCUE H150i Elite Capellix", price: 22000, perfScore: 91, aesthetic: "rgb", heightMm: 55, tdpRating: 350, specs: { socketSupport: ["AM5", "AM4", "LGA1700", "LGA1851"], coolerType: "AIO", radiatorMm: 360 } },

  // ============================ BUDGET BATCH ============================
  // ---- APUs (integrated graphics → office/budget builds need no GPU) ----
  { slug: "ryzen-3-5300g", category: "cpu", brand: "AMD", name: "Ryzen 3 5300G", price: 7000, perfScore: 34, socket: "AM4", powerDraw: 65, specs: { cores: 4, threads: 8, boostClockGhz: 4.2, integratedGraphics: true, memoryTypeSupport: ["DDR4"] } },
  { slug: "ryzen-5-4600g", category: "cpu", brand: "AMD", name: "Ryzen 5 4600G", price: 8000, perfScore: 40, socket: "AM4", powerDraw: 65, specs: { cores: 6, threads: 12, boostClockGhz: 4.2, integratedGraphics: true, memoryTypeSupport: ["DDR4"] } },
  { slug: "ryzen-5-5600g", category: "cpu", brand: "AMD", name: "Ryzen 5 5600G", price: 9500, perfScore: 46, socket: "AM4", powerDraw: 65, specs: { cores: 6, threads: 12, boostClockGhz: 4.4, integratedGraphics: true, memoryTypeSupport: ["DDR4"], note: "Great budget all-rounder, no GPU needed" } },
  { slug: "ryzen-5-8500g", category: "cpu", brand: "AMD", name: "Ryzen 5 8500G", price: 13000, perfScore: 48, socket: "AM5", powerDraw: 65, specs: { cores: 6, threads: 12, boostClockGhz: 5.0, integratedGraphics: true, memoryTypeSupport: ["DDR5"] } },
  { slug: "ryzen-5-8600g", category: "cpu", brand: "AMD", name: "Ryzen 5 8600G", price: 18000, perfScore: 54, socket: "AM5", powerDraw: 65, specs: { cores: 6, threads: 12, boostClockGhz: 5.0, integratedGraphics: true, memoryTypeSupport: ["DDR5"], note: "Radeon 760M plays esports titles" } },
  { slug: "intel-g7400", category: "cpu", brand: "Intel", name: "Pentium Gold G7400", price: 6000, perfScore: 26, socket: "LGA1700", powerDraw: 46, specs: { cores: 2, threads: 4, boostClockGhz: 3.7, integratedGraphics: true, memoryTypeSupport: ["DDR5", "DDR4"] } },
  { slug: "intel-i3-12100", category: "cpu", brand: "Intel", name: "Core i3-12100", price: 9500, perfScore: 44, socket: "LGA1700", powerDraw: 60, specs: { cores: 4, threads: 8, boostClockGhz: 4.3, integratedGraphics: true, memoryTypeSupport: ["DDR5", "DDR4"] } },
  { slug: "intel-i3-13100", category: "cpu", brand: "Intel", name: "Core i3-13100", price: 11000, perfScore: 47, socket: "LGA1700", powerDraw: 60, specs: { cores: 4, threads: 8, boostClockGhz: 4.5, integratedGraphics: true, memoryTypeSupport: ["DDR5", "DDR4"] } },
  { slug: "intel-i5-12400", category: "cpu", brand: "Intel", name: "Core i5-12400", price: 15000, perfScore: 56, socket: "LGA1700", powerDraw: 65, specs: { cores: 6, threads: 12, boostClockGhz: 4.4, integratedGraphics: true, memoryTypeSupport: ["DDR5", "DDR4"] } },

  // ---- budget motherboards ----
  { slug: "asrock-a520m-hdv", category: "motherboard", brand: "ASRock", name: "A520M-HDV", price: 5500, perfScore: 38, socket: "AM4", formFactor: "mATX", memoryType: "DDR4", specs: { memorySlots: 2, maxMemoryGb: 64, m2Slots: 1, chipset: "A520", pcieGen: 3 } },
  { slug: "gigabyte-a620m-s", category: "motherboard", brand: "Gigabyte", name: "A620M-S2H", price: 8000, perfScore: 42, socket: "AM5", formFactor: "mATX", memoryType: "DDR5", specs: { memorySlots: 2, maxMemoryGb: 96, m2Slots: 1, chipset: "A620", pcieGen: 4 } },
  { slug: "intel-h610m-ddr4", category: "motherboard", brand: "MSI", name: "PRO H610M-E DDR4", price: 7500, perfScore: 40, socket: "LGA1700", formFactor: "mATX", memoryType: "DDR4", specs: { memorySlots: 2, maxMemoryGb: 64, m2Slots: 1, chipset: "H610", pcieGen: 4 } },

  // ---- budget RAM ----
  { slug: "crucial-16-ddr4-single", category: "ram", brand: "Crucial", name: "16GB (1x16) DDR4-3200", price: 2800, perfScore: 42, memoryType: "DDR4", capacityGb: 16, speedMhz: 3200, specs: { modules: "1x16GB" } },
  { slug: "sp-16-ddr5-4800", category: "ram", brand: "Silicon Power", name: "16GB (2x8) DDR5-4800", price: 4000, perfScore: 54, memoryType: "DDR5", capacityGb: 16, speedMhz: 4800, specs: { modules: "2x8GB" } },

  // ---- budget storage (entry NVMe, SATA SSD) ----
  { slug: "crucial-bx500-240", category: "storage", brand: "Crucial", name: "BX500 240GB SATA SSD", price: 1600, perfScore: 28, iface: "SATA", capacityGb: 240, specs: { readSpeedMbps: 540 } },
  { slug: "kingston-a400-480", category: "storage", brand: "Kingston", name: "A400 480GB SATA SSD", price: 2400, perfScore: 32, iface: "SATA", capacityGb: 480, specs: { readSpeedMbps: 500 } },
  { slug: "crucial-p3-250", category: "storage", brand: "Crucial", name: "P3 250GB NVMe", price: 2200, perfScore: 40, iface: "NVMe", capacityGb: 250, specs: { readSpeedMbps: 3300 } },

  // ---- budget PSUs ----
  { slug: "ant-vs450", category: "psu", brand: "Ant Esports", name: "VS450L 450W", price: 2500, perfScore: 30, wattage: 450, formFactor: "ATX", specs: { efficiency: "White", modular: "No" } },
  { slug: "cm-mwe-450", category: "psu", brand: "Cooler Master", name: "MWE 450 White V2", price: 3000, perfScore: 36, wattage: 450, formFactor: "ATX", specs: { efficiency: "80+ White", modular: "No" } },
  { slug: "gigabyte-p550b", category: "psu", brand: "Gigabyte", name: "P550B 550W 80+ Bronze", price: 3600, perfScore: 42, wattage: 550, formFactor: "ATX", specs: { efficiency: "80+ Bronze", modular: "No" } },

  // ---- budget cases ----
  { slug: "ant-ice-110", category: "case", brand: "Ant Esports", name: "ICE-110", price: 1800, perfScore: 34, aesthetic: "black", formFactor: "ATX", specs: { formFactorSupport: ["ATX", "mATX", "ITX"], maxGpuLengthMm: 330, maxCoolerHeightMm: 158 } },
  { slug: "zebronics-cronus", category: "case", brand: "Zebronics", name: "Zeb-Cronus", price: 2000, perfScore: 36, aesthetic: "black", formFactor: "ATX", specs: { formFactorSupport: ["ATX", "mATX", "ITX"], maxGpuLengthMm: 320, maxCoolerHeightMm: 160 } },
  { slug: "deepcool-matrexx-40", category: "case", brand: "DeepCool", name: "Matrexx 40", price: 3200, perfScore: 44, aesthetic: "black", formFactor: "mATX", specs: { formFactorSupport: ["mATX", "ITX"], maxGpuLengthMm: 320, maxCoolerHeightMm: 165 } },

  // ---- entry discrete GPUs (for budget builds that still want a card) ----
  { slug: "gt-1030", category: "gpu", brand: "NVIDIA", name: "GeForce GT 1030", price: 8000, perfScore: 15, powerDraw: 30, lengthMm: 150, pcieGen: 3, specs: { vramGb: 2, recommendedPsuW: 300 } },
  { slug: "rx-6400", category: "gpu", brand: "AMD", name: "Radeon RX 6400", price: 11000, perfScore: 28, powerDraw: 53, lengthMm: 165, pcieGen: 4, specs: { vramGb: 4, recommendedPsuW: 350 } },
  { slug: "arc-a380", category: "gpu", brand: "Intel", name: "Arc A380", price: 11000, perfScore: 30, powerDraw: 75, lengthMm: 200, pcieGen: 4, specs: { vramGb: 6, recommendedPsuW: 400 } },
  { slug: "gtx-1650", category: "gpu", brand: "NVIDIA", name: "GeForce GTX 1650", price: 12000, perfScore: 32, powerDraw: 75, lengthMm: 200, pcieGen: 3, specs: { vramGb: 4, recommendedPsuW: 400 } },
  { slug: "rx-6500-xt", category: "gpu", brand: "AMD", name: "Radeon RX 6500 XT", price: 13000, perfScore: 34, powerDraw: 107, lengthMm: 180, pcieGen: 4, specs: { vramGb: 4, recommendedPsuW: 450 } },

  // ============================ PERIPHERALS (optional add-ons) ============================
  // Not part of the compatibility engine — offered as extras on the build/order pages.
  // ---- monitors ----
  { slug: "aoc-24g2", category: "monitor", brand: "AOC", name: "24G2 24\" 144Hz IPS", price: 12000, perfScore: 60, specs: { sizeInch: 24, refreshHz: 144, resolution: "1080p", panel: "IPS", bestFor: ["gaming", "office"] } },
  { slug: "acer-nitro-24", category: "monitor", brand: "Acer", name: "Nitro 24\" 165Hz", price: 11000, perfScore: 58, specs: { sizeInch: 24, refreshHz: 165, resolution: "1080p", panel: "IPS", bestFor: ["gaming"] } },
  { slug: "lg-27gp850", category: "monitor", brand: "LG", name: "UltraGear 27GP850 27\" 165Hz 1440p", price: 32000, perfScore: 82, specs: { sizeInch: 27, refreshHz: 165, resolution: "1440p", panel: "Nano IPS", bestFor: ["gaming"] } },
  { slug: "samsung-g5-27", category: "monitor", brand: "Samsung", name: "Odyssey G5 27\" 165Hz 1440p", price: 22000, perfScore: 74, specs: { sizeInch: 27, refreshHz: 165, resolution: "1440p", panel: "VA", bestFor: ["gaming"] } },
  { slug: "dell-s2721qs", category: "monitor", brand: "Dell", name: "S2721QS 27\" 4K IPS", price: 30000, perfScore: 80, specs: { sizeInch: 27, refreshHz: 60, resolution: "4K", panel: "IPS", bestFor: ["editing", "office", "coding"] } },
  { slug: "asus-proart-27", category: "monitor", brand: "ASUS", name: "ProArt PA278CV 27\" 1440p (100% sRGB)", price: 33000, perfScore: 84, specs: { sizeInch: 27, refreshHz: 75, resolution: "1440p", panel: "IPS", bestFor: ["editing", "rendering3d", "coding"] } },
  { slug: "gigabyte-m32u", category: "monitor", brand: "Gigabyte", name: "M32U 32\" 4K 144Hz", price: 58000, perfScore: 94, specs: { sizeInch: 32, refreshHz: 144, resolution: "4K", panel: "IPS", bestFor: ["gaming", "editing", "rendering3d"] } },

  // ---- keyboards ----
  { slug: "redragon-kumara", category: "keyboard", brand: "Redragon", name: "Kumara K552 Mechanical", price: 2200, perfScore: 50, aesthetic: "rgb", specs: { type: "Mechanical", switches: "Blue", layout: "TKL", wireless: false } },
  { slug: "logitech-g213", category: "keyboard", brand: "Logitech", name: "G213 Prodigy RGB", price: 3500, perfScore: 52, aesthetic: "rgb", specs: { type: "Membrane", layout: "Full", wireless: false } },
  { slug: "keychron-k2", category: "keyboard", brand: "Keychron", name: "K2 Wireless Mechanical", price: 7000, perfScore: 74, specs: { type: "Mechanical", switches: "Brown", layout: "75%", wireless: true, bestFor: ["coding", "office"] } },
  { slug: "razer-huntsman-mini", category: "keyboard", brand: "Razer", name: "Huntsman Mini 60% Optical", price: 9000, perfScore: 80, aesthetic: "rgb", specs: { type: "Optical", switches: "Linear", layout: "60%", wireless: false, bestFor: ["gaming"] } },
  { slug: "logitech-mx-keys", category: "keyboard", brand: "Logitech", name: "MX Keys S", price: 9500, perfScore: 82, specs: { type: "Scissor", layout: "Full", wireless: true, bestFor: ["coding", "office", "editing"] } },

  // ---- mice ----
  { slug: "logitech-g102", category: "mouse", brand: "Logitech", name: "G102 Lightsync", price: 1500, perfScore: 48, aesthetic: "rgb", specs: { dpi: 8000, wireless: false, weightG: 85 } },
  { slug: "razer-deathadder-v2", category: "mouse", brand: "Razer", name: "DeathAdder V2", price: 3500, perfScore: 66, aesthetic: "rgb", specs: { dpi: 20000, wireless: false, weightG: 82, bestFor: ["gaming"] } },
  { slug: "logitech-g502-hero", category: "mouse", brand: "Logitech", name: "G502 Hero", price: 4000, perfScore: 70, aesthetic: "rgb", specs: { dpi: 25600, wireless: false, weightG: 121, bestFor: ["gaming"] } },
  { slug: "logitech-mx-master-3s", category: "mouse", brand: "Logitech", name: "MX Master 3S", price: 9000, perfScore: 86, specs: { dpi: 8000, wireless: true, weightG: 141, bestFor: ["coding", "editing", "office"] } },
  { slug: "razer-viper-v2-pro", category: "mouse", brand: "Razer", name: "Viper V2 Pro Wireless", price: 11000, perfScore: 90, specs: { dpi: 30000, wireless: true, weightG: 58, bestFor: ["gaming"] } },

  // ---- headsets ----
  { slug: "hyperx-cloud-stinger", category: "headset", brand: "HyperX", name: "Cloud Stinger", price: 3200, perfScore: 52, specs: { type: "Wired", surround: false } },
  { slug: "logitech-g435", category: "headset", brand: "Logitech", name: "G435 Wireless", price: 4500, perfScore: 62, specs: { type: "Wireless", surround: false, bestFor: ["gaming"] } },
  { slug: "hyperx-cloud-2", category: "headset", brand: "HyperX", name: "Cloud II", price: 7500, perfScore: 76, specs: { type: "Wired", surround: true, bestFor: ["gaming", "streaming"] } },
  { slug: "steelseries-nova-1", category: "headset", brand: "SteelSeries", name: "Arctis Nova 1", price: 7000, perfScore: 74, specs: { type: "Wired", surround: true, bestFor: ["gaming"] } },
];

async function main() {
  console.log(`Seeding ${COMPONENTS.length} components...`);
  for (const c of COMPONENTS) {
    const { specs, ...scalar } = c;
    await prisma.component.upsert({
      where: { slug: c.slug },
      create: { ...scalar, aesthetic: c.aesthetic ?? "neutral", specs: specs ? (specs as Prisma.InputJsonValue) : undefined },
      update: { ...scalar, aesthetic: c.aesthetic ?? "neutral", specs: specs ? (specs as Prisma.InputJsonValue) : undefined },
    });
  }
  const count = await prisma.component.count();
  console.log(`✔ Seed complete. ${count} components in the database.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
