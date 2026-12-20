/**
 * Bộ tính toán Động học, Xung, Tần số, Bánh răng điện tử (Electronic Gear),
 * Biên dạng vận tốc (T-Curve, S-Curve, Quintic Curve) và Mô-men tải cho hệ thống Servo.
 */

export const ENCODER_PRESETS = [
  {
    id: "17bit",
    label: "17-bit (131,072 xung/vòng — WECON VD2 / VD3E)",
    ppr: 131072,
  },
  {
    id: "23bit",
    label: "23-bit (8,388,608 xung/vòng — WECON VD3E High-Res)",
    ppr: 8388608,
  },
  {
    id: "20bit",
    label: "20-bit (1,048,576 xung/vòng — Panasonic / Yaskawa)",
    ppr: 1048576,
  },
  {
    id: "22bit",
    label: "22-bit (4,194,304 xung/vòng — Mitsubishi MR-J4)",
    ppr: 4194304,
  },
  {
    id: "24bit",
    label: "24-bit (16,777,216 xung/vòng — Delta B3 / A3)",
    ppr: 16777216,
  },
  {
    id: "10000",
    label: "10,000 xung/vòng (Chuẩn PTO mặc định 2500×4)",
    ppr: 10000,
  },
  { id: "custom", label: "Tùy chỉnh (Nhập số PPR bất kỳ)", ppr: null },
];

export const MECHANISM_TYPES = [
  {
    id: "ball_screw",
    name: "Trục Vít Me Bi",
    enName: "Ball Screw",
    axisMode: "Linear mode",
    unit: "mm",
    shortDesc:
      "Biến chuyển động quay thành tịnh tiến chính xác cao (CNC, bàn trượt X-Y-Z).",
  },
  {
    id: "timing_belt",
    name: "Dây Đai Răng & Puly",
    enName: "Timing Belt & Pulley",
    axisMode: "Linear mode",
    unit: "mm",
    shortDesc:
      "Hành trình dài, tốc độ cao (cổng Gantry gắp đặt, máy in, máy đóng gói).",
  },
  {
    id: "rack_pinion",
    name: "Thanh Răng – Bánh Răng",
    enName: "Rack & Pinion",
    axisMode: "Linear mode",
    unit: "mm",
    shortDesc:
      "Hành trình rất dài, chịu tải lớn (máy cắt Laser/Plasma CNC, robot trục thứ 7).",
  },
  {
    id: "rotary_table",
    name: "Bàn Xoay Chia Độ",
    enName: "Rotary Indexing Table",
    axisMode: "Rotation mode",
    unit: "°",
    shortDesc:
      "Quay phân độ góc chính xác 0°~360° (mâm xoay lắp ráp, trục C, cam quay).",
  },
  {
    id: "feed_roller",
    name: "Con Lăn Kéo Màng / Cấp Phôi",
    enName: "Feed Roller / Conveyor",
    axisMode: "Linear mode",
    unit: "mm",
    shortDesc:
      "Lô ép kéo màng bao bì, cắt túi định chiều dài, phóng nhãn tự động.",
  },
];

export const BELT_PITCH_PRESETS = [
  { label: "GT2 (2 mm)", pitch: 2 },
  { label: "HTD 3M (3 mm)", pitch: 3 },
  { label: "HTD 5M / T5 (5 mm)", pitch: 5 },
  { label: "HTD 8M (8 mm)", pitch: 8 },
  { label: "T10 (10 mm)", pitch: 10 },
  { label: "HTD 14M (14 mm)", pitch: 14 },
];

export const PLC_PORT_LIMITS = [
  {
    id: "200k",
    label: "200 kHz (WECON LX5V / LX5S / FX3U Transistor)",
    maxHz: 200000,
  },
  { id: "100k", label: "100 kHz (PLC phổ thông / Opto thường)", maxHz: 100000 },
  { id: "500k", label: "500 kHz (High-speed Open Collector)", maxHz: 500000 },
  { id: "4m", label: "4 MHz (Line Driver Vi sai RS422)", maxHz: 4000000 },
];

/**
 * Thuật toán Euclid tìm Ước chung lớn nhất để rút gọn phân số Bánh răng điện tử
 */
export function gcd(a, b) {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  if (x === 0) return y || 1;
  if (y === 0) return x || 1;
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

/**
 * Xấp xỉ một tỷ số thực (ví dụ có chứa số Pi ở Thanh răng / Con lăn) thành phân số nguyên 32-bit gọn đẹp
 */
export function approximateFraction(ratio, maxDenom = 100000) {
  if (!Number.isFinite(ratio) || ratio <= 0) return { num: 1, den: 1 };

  let h1 = 1;
  let h2 = 0;
  let k1 = 0;
  let k2 = 1;
  let b = ratio;

  for (let i = 0; i < 24; i++) {
    const a = Math.floor(b);
    const hNext = a * h1 + h2;
    const kNext = a * k1 + k2;
    if (kNext > maxDenom) break;
    h2 = h1;
    h1 = hNext;
    k2 = k1;
    k1 = kNext;
    const rem = b - a;
    if (Math.abs(rem) < 1e-11) break;
    b = 1 / rem;
  }

  const g = gcd(h1, k1);
  return {
    num: Math.max(1, Math.round(h1 / g)),
    den: Math.max(1, Math.round(k1 / g)),
  };
}

/**
 * Tính lượng dịch chuyển của bàn máy trên 1 vòng quay của trục tải (Workbench movement per circle)
 */
export function calculateWorkbenchPerCircle(config) {
  const {
    mechanism = "ball_screw",
    screwLeadMm = 10,
    beltInputMode = "teeth",
    beltPitchMm = 5,
    beltPulleyTeeth = 24,
    pulleyDiameterMm = 38.2,
    gearModule = 2,
    pinionTeeth = 20,
    rotaryUnitPerRev = 360,
    rollerDiameterMm = 60,
  } = config;

  switch (mechanism) {
    case "ball_screw": {
      const lead = Math.max(0.1, Number(screwLeadMm) || 10);
      return {
        workbenchPerCircle: lead,
        unit: "mm",
        formulaLabel: `Pb = ${lead} mm/vòng`,
        detail: `Trục vít me quay 1 vòng → Đai ốc bàn máy tiến đúng bằng bước vít Pb = ${lead} mm.`,
      };
    }
    case "timing_belt": {
      if (beltInputMode === "teeth") {
        const pitch = Math.max(0.5, Number(beltPitchMm) || 5);
        const teeth = Math.max(5, Math.round(Number(beltPulleyTeeth) || 24));
        const travel = pitch * teeth;
        const eqDia = travel / Math.PI;
        return {
          workbenchPerCircle: travel,
          unit: "mm",
          formulaLabel: `Z × p = ${teeth} răng × ${pitch} mm = ${travel.toFixed(2)} mm/vòng`,
          detail: `Puly kéo đai quay 1 vòng cuốn đi ${teeth} mắt răng (đường kính vòng chia tương đương Ø${eqDia.toFixed(2)} mm).`,
        };
      }
      const dia = Math.max(1, Number(pulleyDiameterMm) || 38.2);
      const travel = Math.PI * dia;
      return {
        workbenchPerCircle: travel,
        unit: "mm",
        formulaLabel: `π × D = π × ${dia} = ${travel.toFixed(3)} mm/vòng`,
        detail: `Chu vi puly kéo dây đai tính theo đường kính vòng chia Ø${dia} mm.`,
      };
    }
    case "rack_pinion": {
      const mod = Math.max(0.2, Number(gearModule) || 2);
      const teeth = Math.max(6, Math.round(Number(pinionTeeth) || 20));
      const pitchDia = mod * teeth;
      const travel = Math.PI * pitchDia;
      return {
        workbenchPerCircle: travel,
        unit: "mm",
        formulaLabel: `π × m × Z = π × ${mod} × ${teeth} = ${travel.toFixed(3)} mm/vòng`,
        detail: `Đường kính vòng chia bánh răng Pinion D = m × Z = ${pitchDia.toFixed(2)} mm.`,
      };
    }
    case "rotary_table": {
      const revUnit = Math.max(1, Number(rotaryUnitPerRev) || 360);
      return {
        workbenchPerCircle: revUnit,
        unit: revUnit === 360 ? "°" : "unit",
        formulaLabel: `1 vòng bàn xoay = ${revUnit}${revUnit === 360 ? "°" : " đơn vị"}`,
        detail: `Chế độ Rotation Mode với chu kỳ vòng xoay (Cycle of rotation) = ${revUnit}.`,
      };
    }
    case "feed_roller": {
      const dia = Math.max(1, Number(rollerDiameterMm) || 60);
      const travel = Math.PI * dia;
      return {
        workbenchPerCircle: travel,
        unit: "mm",
        formulaLabel: `π × D_lô = π × ${dia} = ${travel.toFixed(3)} mm/vòng`,
        detail: `Con lăn kéo màng Ø${dia} mm quay 1 vòng kéo vật liệu đi một đoạn bằng chu vi lô.`,
      };
    }
    default:
      return {
        workbenchPerCircle: 10,
        unit: "mm",
        formulaLabel: "10 mm/vòng",
        detail: "",
      };
  }
}

/**
 * Tính toán toàn diện các chỉ số Servo, Xung, Tần số, Bánh răng điện tử, Thời gian chạy & Mô-men
 */
export function calculateServoSystem(config) {
  const mechInfo = calculateWorkbenchPerCircle(config);
  const { workbenchPerCircle, unit } = mechInfo;

  const encoderPpr = Math.max(
    100,
    Math.round(Number(config.encoderPpr) || 131072),
  );
  const useGearbox = Boolean(config.useGearbox);

  // Tử số = Số vòng Motor (hoặc Răng tải Z_load); Mẫu số = Số vòng Tải (hoặc Răng motor Z_motor)
  const rawGearNum = useGearbox
    ? Math.max(1, Math.round(Number(config.gearNumerator) || 1))
    : 1;
  const rawGearDen = useGearbox
    ? Math.max(1, Math.round(Number(config.gearDenominator) || 1))
    : 1;
  const gearGcd = gcd(rawGearNum, rawGearDen);
  const simpGearNum = rawGearNum / gearGcd;
  const simpGearDen = rawGearDen / gearGcd;
  const gearRatio = rawGearNum / rawGearDen; // Motor turns per 1 Load shaft turn

  // Quãng đường bàn máy đi được khi ĐỘNG CƠ quay đúng 1 vòng
  const travelPerMotorRev = workbenchPerCircle / gearRatio;

  // Số xung gốc Encoder trên 1 đơn vị hành trình (mm hoặc độ)
  // Khớp công thức PLC Editor 2: (PPR * GearNum) / (Workbench * GearDen)
  const encoderPulsesPerUnit =
    (encoderPpr * rawGearNum) / (workbenchPerCircle * rawGearDen);
  const unitPerEncoderPulse = 1 / encoderPulsesPerUnit;

  // Chế độ điều khiển: "ethercat" (Bus Axis PLC Editor 2) vs "pto" (Phát xung PLC + Electronic Gear)
  const controlMode = config.controlMode || "ethercat";
  const desiredStepUmOrDeg = Math.max(
    0.0001,
    Number(config.desiredStepSize) || 0.01,
  ); // mm/xung hoặc deg/xung
  const portMaxHz = Math.max(10000, Number(config.plcPortMaxHz) || 200000);

  // Ở chế độ PTO: PLC phát xung với độ phân giải mong muốn (VD: 1 xung = 0.01 mm -> 100 xung/mm)
  let commandPulsesPerUnit = encoderPulsesPerUnit;
  let egrNum = 1;
  let egrDen = 1;
  let egrRatio = 1;
  let actualStepPerCommandPulse = unitPerEncoderPulse;

  if (controlMode === "pto") {
    const targetCmdPulsesPerUnit = 1 / desiredStepUmOrDeg;
    const rawEgrRatio = encoderPulsesPerUnit / targetCmdPulsesPerUnit;
    // Nếu cả tử và mẫu đều nguyên chuẩn (ví dụ vít me + răng nguyên) thì tính chính xác trước
    const exactNum = encoderPpr * rawGearNum * desiredStepUmOrDeg;
    const exactDen = workbenchPerCircle * rawGearDen;

    if (
      Math.abs(exactNum - Math.round(exactNum)) < 1e-7 &&
      Math.abs(exactDen - Math.round(exactDen)) < 1e-7
    ) {
      const g = gcd(Math.round(exactNum), Math.round(exactDen));
      egrNum = Math.round(exactNum) / g;
      egrDen = Math.round(exactDen) / g;
    } else {
      const approx = approximateFraction(rawEgrRatio, 100000);
      egrNum = approx.num;
      egrDen = approx.den;
    }
    egrRatio = egrNum / egrDen;
    commandPulsesPerUnit = encoderPulsesPerUnit / egrRatio;
    actualStepPerCommandPulse = 1 / commandPulsesPerUnit;
  }

  // Bài toán di chuyển thực tế
  const moveDistance = Math.max(0.01, Number(config.moveDistance) || 100);
  const targetSpeed = Math.max(0.1, Number(config.targetSpeed) || 200); // Unit/s (mm/s hoặc °/s)
  const accTimeMs = Math.max(10, Number(config.accTimeMs) || 150);
  const velocityCurve = config.velocityCurve || "S"; // "T" | "S" | "Quintic"

  // Tổng số xung lệnh cần phát cho hành trình S
  const totalCommandPulses = moveDistance * commandPulsesPerUnit;
  const totalEncoderPulses = moveDistance * encoderPulsesPerUnit;

  // Vòng quay trục tải & trục động cơ cho hành trình S
  const loadRevolutions = moveDistance / workbenchPerCircle;
  const motorRevolutions = loadRevolutions * gearRatio;

  // Tần số phát xung ở vận tốc đặt V_target
  const commandPulseFreqHz = targetSpeed * commandPulsesPerUnit;
  const encoderFeedbackFreqHz = targetSpeed * encoderPulsesPerUnit;

  // Tốc độ quay trục tải & trục động cơ (RPM) tại V_target
  const loadRpm = (targetSpeed / workbenchPerCircle) * 60;
  const motorRpm = loadRpm * gearRatio;

  // Động học biên dạng vận tốc (T-Curve, S-Curve, Quintic)
  const tAccSec = accTimeMs / 1000;
  // Quãng đường cần cho Tăng tốc + Giảm tốc đối xứng khi đạt đủ targetSpeed: S_acc + S_dec = targetSpeed * tAccSec
  const minDistForFullSpeed = targetSpeed * tAccSec;
  const isTriangular = moveDistance < minDistForFullSpeed;

  let peakSpeed = targetSpeed;
  let actualTAcc = tAccSec;
  let tConst = 0;

  if (isTriangular) {
    // Thu ngắn thời gian tăng tốc giữ nguyên gia tốc trung bình A_avg = targetSpeed / tAccSec
    const avgAccel = targetSpeed / tAccSec;
    actualTAcc = Math.sqrt(moveDistance / avgAccel);
    peakSpeed = avgAccel * actualTAcc;
    tConst = 0;
  } else {
    tConst = (moveDistance - minDistForFullSpeed) / targetSpeed;
  }

  const totalMoveTimeSec = 2 * actualTAcc + tConst;
  const avgAccel = peakSpeed / Math.max(0.001, actualTAcc);

  // Hệ số gia tốc đỉnh tùy theo dạng đường cong
  const curveFactor =
    velocityCurve === "Quintic" ? 1.875 : velocityCurve === "S" ? 1.5 : 1.0;
  const peakLinearAccel = avgAccel * curveFactor;

  // Ước tính Lực đẩy & Mô-men xoắn tải cơ bản (cho chuyển động tịnh tiến / bàn máy)
  const loadMassKg = Math.max(0.1, Number(config.loadMassKg) || 15);
  const frictionCoeff = Math.max(0.001, Number(config.frictionCoeff) || 0.05);
  const efficiency = 0.9;

  let peakTorqueNm = 0;
  let ratedTorqueNm = 0;
  if (config.mechanism === "rotary_table") {
    // Coi bàn xoay đĩa đặc bán kính ~ 0.15m: J_load = 0.5 * m * R^2
    const radiusM = 0.15;
    const jLoad = 0.5 * loadMassKg * radiusM * radiusM;
    const alphaLoadRad = (peakLinearAccel * Math.PI) / 180;
    const tLoad = jLoad * alphaLoadRad + 0.2;
    peakTorqueNm = tLoad / (gearRatio * efficiency);
    ratedTorqueNm = 0.2 / (gearRatio * efficiency);
  } else {
    const accelMps2 = peakLinearAccel / 1000; // mm/s² -> m/s²
    const frictionForceN = loadMassKg * 9.81 * frictionCoeff;
    const inertiaForceN = loadMassKg * accelMps2;
    const totalPeakForceN = frictionForceN + inertiaForceN;
    const leadMeters = workbenchPerCircle / 1000;
    // T_load = (F * Pb) / (2 * pi * eta) -> T_motor = T_load / gearRatio
    ratedTorqueNm =
      (frictionForceN * leadMeters) / (2 * Math.PI * efficiency * gearRatio);
    peakTorqueNm =
      (totalPeakForceN * leadMeters) / (2 * Math.PI * efficiency * gearRatio);
  }

  const peakMechPowerW = (peakTorqueNm * motorRpm * 2 * Math.PI) / 60;
  // Gợi ý công suất motor chuẩn công nghiệp (hệ số dự trữ 1.5x)
  const standardPowers = [100, 200, 400, 750, 1000, 1500, 2000, 3000, 5000];
  const reqPower = Math.max(peakMechPowerW * 1.4, peakTorqueNm * 314 * 0.8); // dựa theo cả mô-men định mức @3000rpm
  const recommendedWatt =
    standardPowers.find((w) => w >= reqPower) ||
    standardPowers[standardPowers.length - 1];

  // Cảnh báo kỹ thuật thông minh
  const warnings = [];
  if (motorRpm > 5000) {
    warnings.push({
      level: "error",
      text: `Tốc độ động cơ đạt ${motorRpm.toFixed(0)} RPM — Vượt ngưỡng tối đa cơ khí của đa số Servo thông dụng (3000~5000 RPM)! Hãy giảm vận tốc chạy, tăng bước vít me/chu vi puly hoặc giảm tỷ số hộp số.`,
    });
  } else if (motorRpm > 3000) {
    warnings.push({
      level: "warn",
      text: `Tốc độ động cơ ${motorRpm.toFixed(0)} RPM đang cao hơn tốc độ định mức 3000 RPM (vùng suy giảm mô-men). Đảm bảo model Servo hỗ trợ Max Speed 5000~6000 RPM.`,
    });
  }

  if (controlMode === "pto" && commandPulseFreqHz > portMaxHz) {
    warnings.push({
      level: "error",
      text: `Tần số phát xung yêu cầu (${(commandPulseFreqHz / 1000).toFixed(1)} kHz) VƯỢT QUÁ giới hạn cổng phát xung PLC (${(portMaxHz / 1000).toFixed(0)} kHz)! Hãy tăng kích thước 1 bước xung (tăng Bánh răng điện tử CMX/CDV) hoặc chuyển sang mạng EtherCAT.`,
    });
  }

  if (controlMode === "pto" && (egrRatio < 0.001 || egrRatio > 1000)) {
    warnings.push({
      level: "error",
      text: `Tỷ số Bánh răng điện tử (${egrRatio.toFixed(4)}) nằm ngoài dải cho phép [1/1000 ~ 1000] của WECON Servo VD3E/VD2 → Drive sẽ báo lỗi Er.35!`,
    });
  }

  // Sinh dữ liệu đồ thị động học (120 điểm mượt)
  const profileData = generateMotionProfileSeries({
    totalTime: totalMoveTimeSec,
    tAcc: actualTAcc,
    tConst,
    peakSpeed,
    curve: velocityCurve,
    commandPulsesPerUnit,
  });

  return {
    mechInfo,
    unit,
    workbenchPerCircle,
    encoderPpr,
    useGearbox,
    rawGearNum,
    rawGearDen,
    simpGearNum,
    simpGearDen,
    gearRatio,
    travelPerMotorRev,
    encoderPulsesPerUnit,
    unitPerEncoderPulse,
    controlMode,
    egrNum,
    egrDen,
    egrRatio,
    commandPulsesPerUnit,
    actualStepPerCommandPulse,
    moveDistance,
    targetSpeed,
    peakSpeed,
    totalCommandPulses,
    totalEncoderPulses,
    loadRevolutions,
    motorRevolutions,
    commandPulseFreqHz,
    encoderFeedbackFreqHz,
    loadRpm,
    motorRpm,
    totalMoveTimeSec,
    actualTAcc,
    tConst,
    isTriangular,
    avgAccel,
    peakLinearAccel,
    ratedTorqueNm,
    peakTorqueNm,
    peakMechPowerW,
    recommendedWatt,
    warnings,
    profileData,
  };
}

/**
 * Sinh chuỗi thời gian Vị trí s(t), Vận tốc v(t), Gia tốc a(t) và Tần số xung f(t)
 */
function generateMotionProfileSeries({
  totalTime,
  tAcc,
  tConst,
  peakSpeed,
  curve,
  commandPulsesPerUnit,
}) {
  const steps = 120;
  const safeTotal = Math.max(0.02, totalTime);
  const dt = safeTotal / steps;
  const data = [];

  const evalUnitProfile = (tau) => {
    const u = Math.max(0, Math.min(1, tau));
    if (curve === "Quintic") {
      // Vận tốc Spline bậc 5: v(0)=0, v(1)=1, a(0)=a(1)=0, j(0)=j(1)=0
      const vNorm = 10 * u ** 3 - 15 * u ** 4 + 6 * u ** 5;
      const aNorm = 30 * u ** 2 - 60 * u ** 3 + 30 * u ** 4;
      return { vNorm, aNorm };
    }
    if (curve === "S") {
      // Vận tốc S-Curve bậc 3: v(0)=0, v(1)=1, a(0)=a(1)=0
      const vNorm = 3 * u ** 2 - 2 * u ** 3;
      const aNorm = 6 * u - 6 * u ** 2;
      return { vNorm, aNorm };
    }
    // T-shaped (Hình thang tuyến tính)
    return { vNorm: u, aNorm: u > 0 && u < 1 ? 1 : 0.5 };
  };

  let pos = 0;
  let prevV = 0;

  for (let i = 0; i <= steps; i++) {
    const t = i * dt;
    let v = 0;
    let a = 0;

    if (t < tAcc && tAcc > 0) {
      const { vNorm, aNorm } = evalUnitProfile(t / tAcc);
      v = peakSpeed * vNorm;
      a = (peakSpeed / tAcc) * (curve === "T" ? 1 : aNorm);
    } else if (t <= tAcc + tConst) {
      v = peakSpeed;
      a = 0;
    } else if (t < safeTotal && tAcc > 0) {
      const tDecElapsed = t - (tAcc + tConst);
      const { vNorm, aNorm } = evalUnitProfile(1 - tDecElapsed / tAcc);
      v = peakSpeed * vNorm;
      a = -(peakSpeed / tAcc) * (curve === "T" ? 1 : aNorm);
    } else {
      v = 0;
      a = 0;
    }

    if (i > 0) {
      pos += 0.5 * (prevV + v) * dt;
    }
    prevV = v;

    data.push({
      timeMs: Math.round(t * 1000),
      timeSec: Number(t.toFixed(3)),
      position: Number(pos.toFixed(3)),
      velocity: Number(v.toFixed(2)),
      acceleration: Number(a.toFixed(1)),
      freqKhz: Number(((v * commandPulsesPerUnit) / 1000).toFixed(2)),
    });
  }

  return data;
}
