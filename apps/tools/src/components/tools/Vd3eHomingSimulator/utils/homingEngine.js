import { HOMING_METHOD_MAP } from "./homingMethods.js";

export const STAGE_CONFIG = {
  min: 0,
  max: 100,
  notEnd: 12, // NOT active: x <= 12
  hwStart: 41, // HW active: 41 <= x <= 59
  hwEnd: 59,
  potStart: 88, // POT active: x >= 88
  zPitch: 6, // Xung Z mỗi 6 mm (tương ứng 1 vòng vít me)
  zPhase: 2, // Vị trí xung Z: 2, 8, 14, 20, 26, 32, 38, 44, 50, 56, 62, 68, 74, 80, 86, 92, 98
};

export function getZPositions() {
  const list = [];
  for (
    let z = STAGE_CONFIG.zPhase;
    z <= STAGE_CONFIG.max - 1;
    z += STAGE_CONFIG.zPitch
  ) {
    list.push(Number(z.toFixed(3)));
  }
  return list;
}

export function readSensors(x) {
  return {
    not: x <= STAGE_CONFIG.notEnd ? 1 : 0,
    hw: x >= STAGE_CONFIG.hwStart && x <= STAGE_CONFIG.hwEnd ? 1 : 0,
    pot: x >= STAGE_CONFIG.potStart ? 1 : 0,
  };
}

function getStartZone(x) {
  if (x <= STAGE_CONFIG.notEnd) return "ON_NOT";
  if (x < STAGE_CONFIG.hwStart) return "LEFT_HW";
  if (x <= STAGE_CONFIG.hwEnd) return "ON_HW";
  if (x < STAGE_CONFIG.potStart) return "RIGHT_HW";
  return "ON_POT";
}

function crossedTargetZ(prevX, nextX, dir, zPositions) {
  if (dir > 0) {
    for (const z of zPositions) {
      if (prevX < z && nextX >= z) return z;
    }
  } else if (dir < 0) {
    for (let i = zPositions.length - 1; i >= 0; i--) {
      const z = zPositions[i];
      if (prevX > z && nextX <= z) return z;
    }
  }
  return null;
}

function nearestZMatch(prevX, nextX, zPositions) {
  const minX = Math.min(prevX, nextX);
  const maxX = Math.max(prevX, nextX);
  for (const z of zPositions) {
    if (z >= minX && z <= maxX) return z;
  }
  return null;
}

/**
 * Xây dựng bộ mô phỏng đầy đủ theo bước thời gian vật lý thực tế (200Hz nội bộ -> xuất mẫu 60Hz).
 * Trả về toàn bộ các frame, phases (bước giải thích trực tiếp), quỹ đạo, điểm chốt gốc và trạng thái lỗi.
 */
export function simulateHoming({
  methodId = 1,
  startPos = 65,
  highSpeed = 24, // mm/s (6099h:01)
  lowSpeed = 7, // mm/s (6099h:02)
  accel = 95, // mm/s² (609Ah)
  homeOffset = 0, // mm (607Ch)
}) {
  const method = HOMING_METHOD_MAP[methodId] || HOMING_METHOD_MAP[1];
  const zPositions = getZPositions();
  const baseMethod = method.mirrorOf || method.id;
  const usesZ = method.usesZ;

  // Chuẩn hóa vận tốc an toàn
  const H = Math.max(8, Math.min(45, Number(highSpeed) || 24));
  const L = Math.max(2, Math.min(H - 2, Number(lowSpeed) || 7));
  const A = Math.max(30, Math.min(250, Number(accel) || 95));
  const offset = Number(homeOffset) || 0;
  const clampedStart = Math.max(2, Math.min(98, Number(startPos) || 50));
  const startZone = getStartZone(clampedStart);

  // Trường hợp đặc biệt: Method 35 (Zeroing tại chỗ không chuyển động)
  if (baseMethod === 35) {
    const sensors = readSensors(clampedStart);
    const originCoord = clampedStart + offset;
    const phases = [
      {
        id: "ready",
        label: "Kích hoạt Bit 4 (6040h: 0x000F → 0x001F)",
        detail:
          "Servo đang ON ở chế độ Homing Mode (6060h = 6), nhận lệnh bắt đầu về gốc.",
        startTime: 0,
        endTime: 0.35,
      },
      {
        id: "latch",
        label: "Chốt trực tiếp vị trí đứng yên làm gốc cơ khí",
        detail: `Động cơ đứng yên tại ${clampedStart.toFixed(1)} mm. Ghi nhận điểm 0 cơ khí và bù 607Ch = ${offset} mm (6064h = ${(-offset).toFixed(1)} mm).`,
        startTime: 0.35,
        endTime: 0.9,
      },
    ];
    const frames = [];
    const dt = 1 / 60;
    for (let t = 0; t <= 0.9 + 1e-6; t += dt) {
      const done = t >= 0.45;
      frames.push({
        t: Number(t.toFixed(3)),
        x: clampedStart,
        v: 0,
        targetV: 0,
        speedMode: "IDLE",
        phaseId: done ? "latch" : "ready",
        phaseIndex: done ? 1 : 0,
        not: sensors.not,
        hw: sensors.hw,
        pot: sensors.pot,
        zPulse: false,
        controlword: t >= 0.2 ? 0x001f : 0x000f,
        statusword: done ? 0x9437 : 0x0437, // Bit15+12+10 when done
        bit10: done ? 1 : 0,
        bit12: done ? 1 : 0,
        bit13: 0,
        bit15: done ? 1 : 0,
        logicalPos: done ? -offset : clampedStart,
      });
    }
    return {
      method,
      startPos: clampedStart,
      startZone,
      zPositions,
      frames,
      phases,
      duration: 0.9,
      mechZeroPos: clampedStart,
      originPos: originCoord,
      latchedTime: 0.45,
      hasError: false,
      errorMessage: null,
      trajectory: [{ x: clampedStart, yLevel: 0, speedMode: "IDLE", t: 0 }],
    };
  }

  // Tạo kế hoạch state-machine tổng quát bằng các pha tuần tự
  const plan = buildMotionPlan(
    baseMethod,
    usesZ,
    clampedStart,
    startZone,
    H,
    L,
  );

  // Mô phỏng tích phân vật lý 200Hz (dt = 0.005s)
  const simDt = 0.005;
  const maxSimTime = 24;
  let t = 0;
  let x = clampedStart;
  let v = 0;
  let stepIdx = 0;
  let latchedZeroPos = null;
  let latchedTime = null;
  let hasError = false;
  let errorMessage = null;
  let decelStopActive = false;

  const rawSamples = [];
  const phasesTimeline = [];
  let currentPhaseStart = 0;

  const pushPhaseTimeline = (idx, endT, customDetail) => {
    const step = plan[idx];
    if (!step) return;
    phasesTimeline.push({
      id: step.id,
      label: step.label,
      detail: customDetail || step.detail,
      startTime: Number(currentPhaseStart.toFixed(3)),
      endTime: Number(endT.toFixed(3)),
    });
    currentPhaseStart = endT;
  };

  while (t < maxSimTime) {
    const prevX = x;
    const prevSensors = readSensors(prevX);

    // Xác định vận tốc mục tiêu
    let targetV = 0;
    let speedMode = "IDLE";
    if (!decelStopActive && !hasError && stepIdx < plan.length) {
      const step = plan[stepIdx];
      targetV = step.dir * (step.speed === "H" ? H : L);
      speedMode = step.speed;
    }

    // Cập nhật vận tốc theo gia tốc A
    if (v < targetV) {
      v = Math.min(targetV, v + A * simDt);
    } else if (v > targetV) {
      v = Math.max(targetV, v - A * simDt);
    }

    x = x + v * simDt;

    // Kẹp trong khung vật lý
    if (x <= STAGE_CONFIG.min) {
      x = STAGE_CONFIG.min;
      v = 0;
      if (!decelStopActive && !hasError) {
        hasError = true;
        errorMessage =
          "Chạm giới hạn cơ khí đầu Âm (0 mm) mà chưa tìm thấy tín hiệu gốc! Kiểm tra lại vị trí xuất phát hoặc chuyển sang Method có tự đảo chiều (Method 11–14 / 27–30).";
        pushPhaseTimeline(stepIdx, t, errorMessage);
        decelStopActive = true;
      }
    } else if (x >= STAGE_CONFIG.max) {
      x = STAGE_CONFIG.max;
      v = 0;
      if (!decelStopActive && !hasError) {
        hasError = true;
        errorMessage =
          "Chạm giới hạn cơ khí đầu Dương (100 mm) mà chưa tìm thấy tín hiệu gốc! Kiểm tra lại vị trí xuất phát hoặc chuyển sang Method có tự đảo chiều (Method 7–10 / 23–26).";
        pushPhaseTimeline(stepIdx, t, errorMessage);
        decelStopActive = true;
      }
    }

    const nextSensors = readSensors(x);
    const zCrossed = nearestZMatch(prevX, x, zPositions);

    rawSamples.push({
      t,
      x,
      v,
      targetV,
      speedMode: decelStopActive ? "DECEL" : speedMode,
      stepIdx: Math.min(stepIdx, plan.length - 1),
      not: nextSensors.not,
      hw: nextSensors.hw,
      pot: nextSensors.pot,
      zPulse: zCrossed !== null && Math.abs(v) > 0.05,
      hasError,
      done: decelStopActive && !hasError && Math.abs(v) < 0.05,
    });

    // Kiểm tra điều kiện chuyển pha hoặc lỗi
    if (!decelStopActive && !hasError && stepIdx < plan.length) {
      const step = plan[stepIdx];

      // Kiểm tra lỗi Overtravel nếu method không hỗ trợ đảo chiều tại limit switch
      if (step.failOnPot && prevSensors.pot === 0 && nextSensors.pot === 1) {
        hasError = true;
        errorMessage =
          "Cảnh báo Overtravel: Đụng công tắc giới hạn POT trước khi gặp cảm biến gốc HW! Method này không tự đảo chiều tại POT — hãy xuất phát bên trái HW hoặc dùng Method 7–10 (23–26).";
        pushPhaseTimeline(stepIdx, t, errorMessage);
        decelStopActive = true;
        t += simDt;
        continue;
      }
      if (step.failOnNot && prevSensors.not === 0 && nextSensors.not === 1) {
        hasError = true;
        errorMessage =
          "Cảnh báo Overtravel: Đụng công tắc giới hạn NOT trước khi gặp cảm biến gốc HW! Method này không tự đảo chiều tại NOT — hãy xuất phát bên phải HW hoặc dùng Method 11–14 (27–30).";
        pushPhaseTimeline(stepIdx, t, errorMessage);
        decelStopActive = true;
        t += simDt;
        continue;
      }

      let triggered = false;
      let latchAt = null;

      switch (step.until) {
        case "NOT_RISING":
          if (prevSensors.not === 0 && nextSensors.not === 1) triggered = true;
          break;
        case "NOT_FALLING":
          if (
            prevSensors.not === 1 &&
            nextSensors.not === 0 &&
            v * step.dir > 0
          ) {
            triggered = true;
            latchAt = STAGE_CONFIG.notEnd;
          }
          break;
        case "POT_RISING":
          if (prevSensors.pot === 0 && nextSensors.pot === 1) triggered = true;
          break;
        case "POT_FALLING":
          if (
            prevSensors.pot === 1 &&
            nextSensors.pot === 0 &&
            v * step.dir > 0
          ) {
            triggered = true;
            latchAt = STAGE_CONFIG.potStart;
          }
          break;
        case "HW_LEFT_RISING":
          if (
            prevX < STAGE_CONFIG.hwStart &&
            x >= STAGE_CONFIG.hwStart &&
            v > 0
          ) {
            triggered = true;
            latchAt = STAGE_CONFIG.hwStart;
          }
          break;
        case "HW_LEFT_FALLING":
          if (
            prevX >= STAGE_CONFIG.hwStart &&
            x < STAGE_CONFIG.hwStart &&
            v < 0
          ) {
            triggered = true;
            latchAt = STAGE_CONFIG.hwStart;
          }
          break;
        case "HW_RIGHT_RISING":
          if (prevX > STAGE_CONFIG.hwEnd && x <= STAGE_CONFIG.hwEnd && v < 0) {
            triggered = true;
            latchAt = STAGE_CONFIG.hwEnd;
          }
          break;
        case "HW_RIGHT_FALLING":
          if (prevX <= STAGE_CONFIG.hwEnd && x > STAGE_CONFIG.hwEnd && v > 0) {
            triggered = true;
            latchAt = STAGE_CONFIG.hwEnd;
          }
          break;
        case "HW_ANY_RISING":
          if (prevSensors.hw === 0 && nextSensors.hw === 1) triggered = true;
          break;
        case "FIRST_Z": {
          const hitZ = crossedTargetZ(prevX, x, step.dir, zPositions);
          if (hitZ !== null && v * step.dir > 0) {
            triggered = true;
            latchAt = hitZ;
          }
          break;
        }
        default:
          break;
      }

      if (triggered) {
        pushPhaseTimeline(stepIdx, t);
        if (step.isFinalTarget) {
          latchedZeroPos = latchAt !== null ? latchAt : Number(x.toFixed(2));
          latchedTime = t;
          decelStopActive = true;
        } else {
          stepIdx++;
        }
      }
    } else if (decelStopActive) {
      // Giữ thêm 0.4s sau khi dừng hẳn
      if (Math.abs(v) < 0.05) {
        if (!rawSamples._stoppedAt) {
          rawSamples._stoppedAt = t;
          if (!hasError) {
            phasesTimeline.push({
              id: "homing_done",
              label: "Hoàn tất về gốc (Bit 15 = 1, Bit 10 = 1)",
              detail: `Dừng chính xác và chốt điểm gốc cơ khí tại ${(latchedZeroPos ?? x).toFixed(2)} mm. Áp dụng Home Offset 607Ch = ${offset} mm.`,
              startTime: Number(currentPhaseStart.toFixed(3)),
              endTime: Number((t + 0.45).toFixed(3)),
            });
          }
        }
        if (t - rawSamples._stoppedAt >= 0.45) {
          break;
        }
      }
    }

    t += simDt;
  }

  // Lấy mẫu lại về ~60Hz cho UI & SVG mượt mà
  const frames = [];
  const sampleInterval = 3; // 200Hz / 3 ≈ 66.7Hz
  for (let i = 0; i < rawSamples.length; i += sampleInterval) {
    const s = rawSamples[i];
    const done =
      !hasError &&
      latchedTime !== null &&
      s.t >= latchedTime &&
      Math.abs(s.v) < 0.1;
    const activePhaseIdx = Math.max(
      0,
      phasesTimeline.findIndex((p) => s.t >= p.startTime && s.t <= p.endTime),
    );
    // Kiểm tra xem có xung Z nào trong cửa sổ mẫu này không
    let zAny = false;
    for (let k = i; k < Math.min(i + sampleInterval, rawSamples.length); k++) {
      if (rawSamples[k].zPulse) {
        zAny = true;
        break;
      }
    }

    const mechRef = latchedZeroPos ?? x;
    const logicalPos = done ? s.x - (mechRef + offset) : s.x;

    frames.push({
      t: Number(s.t.toFixed(3)),
      x: Number(s.x.toFixed(3)),
      v: Number(s.v.toFixed(2)),
      targetV: Number(s.targetV.toFixed(2)),
      speedMode: s.speedMode,
      phaseIndex: activePhaseIdx,
      phaseId: phasesTimeline[activePhaseIdx]?.id || "homing",
      not: s.not,
      hw: s.hw,
      pot: s.pot,
      zPulse: zAny,
      controlword: 0x001f,
      statusword: hasError ? 0x2437 : done ? 0x9437 : 0x0437,
      bit10: done ? 1 : 0,
      bit12: done ? 1 : 0,
      bit13: hasError ? 1 : 0,
      bit15: done ? 1 : 0,
      logicalPos: Number(logicalPos.toFixed(2)),
    });
  }

  // Đảm bảo frame cuối cùng có mặt
  const lastRaw = rawSamples[rawSamples.length - 1];
  if (
    lastRaw &&
    (frames.length === 0 || frames[frames.length - 1].t < lastRaw.t - 0.001)
  ) {
    const done = !hasError && latchedTime !== null;
    const mechRef = latchedZeroPos ?? lastRaw.x;
    frames.push({
      t: Number(lastRaw.t.toFixed(3)),
      x: Number(lastRaw.x.toFixed(3)),
      v: 0,
      targetV: 0,
      speedMode: "IDLE",
      phaseIndex: Math.max(0, phasesTimeline.length - 1),
      phaseId: phasesTimeline[phasesTimeline.length - 1]?.id || "homing_done",
      not: lastRaw.not,
      hw: lastRaw.hw,
      pot: lastRaw.pot,
      zPulse: false,
      controlword: 0x001f,
      statusword: hasError ? 0x2437 : done ? 0x9437 : 0x0437,
      bit10: done ? 1 : 0,
      bit12: done ? 1 : 0,
      bit13: hasError ? 1 : 0,
      bit15: done ? 1 : 0,
      logicalPos: Number(
        (done ? lastRaw.x - (mechRef + offset) : lastRaw.x).toFixed(2),
      ),
    });
  }

  const duration = frames.length ? frames[frames.length - 1].t : 0;
  const finalMechZero = !hasError ? latchedZeroPos : null;
  const originPos = finalMechZero !== null ? finalMechZero + offset : null;

  return {
    method,
    startPos: clampedStart,
    startZone,
    zPositions,
    frames,
    phases: phasesTimeline,
    duration,
    mechZeroPos: finalMechZero,
    originPos,
    latchedTime,
    hasError,
    errorMessage,
  };
}

/**
 * Sinh chuỗi các bước (steps) chuẩn CiA 402 cho từng Method + vị trí xuất phát
 */
function buildMotionPlan(baseMethod, usesZ, startPos, startZone, H, L) {
  const onNOT = startZone === "ON_NOT";
  const onPOT = startZone === "ON_POT";
  const onHW = startZone === "ON_HW";
  const isLeftOfHW = startPos < STAGE_CONFIG.hwStart; // bao gồm ON_NOT & LEFT_HW
  const isRightOfHW = startPos > STAGE_CONFIG.hwEnd; // bao gồm ON_POT & RIGHT_HW

  const finishZ = (dir) => ({
    id: "search_z",
    dir,
    speed: "L",
    until: "FIRST_Z",
    isFinalTarget: true,
    label: `Dò xung Z đầu tiên (tốc độ L, chiều ${dir > 0 ? "thuận +" : "nghịch -"})`,
    detail: `Tiếp tục chạy ở tốc độ thấp L = ${L} mm/s và chốt điểm gốc cơ khí ngay khi bắt gặp xung Z của Encoder.`,
  });

  switch (baseMethod) {
    // ================= 1 & 17: NOT =================
    case 1: {
      if (onNOT) {
        return [
          {
            id: "exit_not",
            dir: 1,
            speed: "L",
            until: "NOT_FALLING",
            isFinalTarget: !usesZ,
            label: "Thoát công tắc NOT ở tốc độ thấp L (chiều +)",
            detail:
              "Đang đè lên NOT (NOT=1), chạy thuận tốc độ L để rời khỏi cạnh xuống của NOT.",
          },
          ...(usesZ ? [finishZ(1)] : []),
        ];
      }
      return [
        {
          id: "find_not",
          dir: -1,
          speed: "H",
          until: "NOT_RISING",
          isFinalTarget: false,
          label: "Chạy nghịch tốc độ cao H tìm công tắc NOT",
          detail: `Chạy nghịch ở tốc độ cao H = ${H} mm/s hướng về công tắc giới hạn âm NOT.`,
        },
        {
          id: "exit_not",
          dir: 1,
          speed: "L",
          until: "NOT_FALLING",
          isFinalTarget: !usesZ,
          label: "Đảo chiều chạy thuận tốc độ thấp L thoát NOT",
          detail: `Chạm NOT → giảm tốc và đảo chiều chạy thuận ở tốc độ L = ${L} mm/s thoát cạnh xuống NOT.`,
        },
        ...(usesZ ? [finishZ(1)] : []),
      ];
    }

    // ================= 2 & 18: POT =================
    case 2: {
      if (onPOT) {
        return [
          {
            id: "exit_pot",
            dir: -1,
            speed: "L",
            until: "POT_FALLING",
            isFinalTarget: !usesZ,
            label: "Thoát công tắc POT ở tốc độ thấp L (chiều -)",
            detail:
              "Đang đè lên POT (POT=1), chạy nghịch tốc độ L để rời khỏi cạnh xuống của POT.",
          },
          ...(usesZ ? [finishZ(-1)] : []),
        ];
      }
      return [
        {
          id: "find_pot",
          dir: 1,
          speed: "H",
          until: "POT_RISING",
          isFinalTarget: false,
          label: "Chạy thuận tốc độ cao H tìm công tắc POT",
          detail: `Chạy thuận ở tốc độ cao H = ${H} mm/s hướng về công tắc giới hạn dương POT.`,
        },
        {
          id: "exit_pot",
          dir: -1,
          speed: "L",
          until: "POT_FALLING",
          isFinalTarget: !usesZ,
          label: "Đảo chiều chạy nghịch tốc độ thấp L thoát POT",
          detail: `Chạm POT → giảm tốc và đảo chiều chạy nghịch ở tốc độ L = ${L} mm/s thoát cạnh xuống POT.`,
        },
        ...(usesZ ? [finishZ(-1)] : []),
      ];
    }

    // ================= 3 & 19: HW 1 phía (thoát cạnh trái sang trái) =================
    case 3: {
      if (onHW) {
        return [
          {
            id: "exit_hw_left",
            dir: -1,
            speed: "L",
            until: "HW_LEFT_FALLING",
            isFinalTarget: !usesZ,
            label: "Thoát cạnh trái HW ở tốc độ L (chiều -)",
            detail:
              "Đang đứng trên HW (HW=1), chạy nghịch tốc độ L để rời cạnh xuống trái của HW.",
          },
          ...(usesZ ? [finishZ(-1)] : []),
        ];
      }
      return [
        {
          id: "find_hw",
          dir: 1,
          speed: "H",
          until: "HW_LEFT_RISING",
          failOnPot: true,
          isFinalTarget: false,
          label: "Chạy thuận tốc độ cao H tìm cảm biến HW",
          detail: `Chạy thuận tốc độ H = ${H} mm/s tìm cạnh trái HW (lưu ý: không đảo chiều nếu chạm POT).`,
        },
        {
          id: "exit_hw_left",
          dir: -1,
          speed: "L",
          until: "HW_LEFT_FALLING",
          isFinalTarget: !usesZ,
          label: "Đảo chiều chạy nghịch tốc độ L thoát cạnh trái HW",
          detail: `Gặp cạnh trái HW → đảo chiều chạy nghịch ở tốc độ thấp L = ${L} mm/s qua cạnh xuống trái HW.`,
        },
        ...(usesZ ? [finishZ(-1)] : []),
      ];
    }

    // ================= 4 & 20: HW 1 phía (vào cạnh trái theo chiều +) =================
    case 4: {
      if (onHW) {
        return [
          {
            id: "leave_hw_left",
            dir: -1,
            speed: "H",
            until: "HW_LEFT_FALLING",
            isFinalTarget: false,
            label: "Chạy nghịch tốc độ H thoát khỏi cạnh trái HW",
            detail:
              "Đang đứng trên HW (HW=1), chạy nghịch tốc độ H lùi ra khỏi cạnh trái của cảm biến HW.",
          },
          {
            id: "enter_hw_left",
            dir: 1,
            speed: "L",
            until: "HW_LEFT_RISING",
            isFinalTarget: !usesZ,
            label: "Đảo chiều chạy thuận tốc độ L vào cạnh trái HW",
            detail: "Chạy thuận tốc độ L tiến vào cạnh lên trái của HW.",
          },
          ...(usesZ ? [finishZ(1)] : []),
        ];
      }
      return [
        {
          id: "enter_hw_left",
          dir: 1,
          speed: "L",
          until: "HW_LEFT_RISING",
          failOnPot: true,
          isFinalTarget: !usesZ,
          label: "Chạy thuận tốc độ thấp L dò cạnh lên trái HW",
          detail: `Xuất phát với HW=0, chạy thuận tốc độ L = ${L} mm/s tiến vào cạnh lên trái của HW.`,
        },
        ...(usesZ ? [finishZ(1)] : []),
      ];
    }

    // ================= 5 & 21: HW 1 phía (thoát cạnh phải sang phải) =================
    case 5: {
      if (onHW) {
        return [
          {
            id: "exit_hw_right",
            dir: 1,
            speed: "L",
            until: "HW_RIGHT_FALLING",
            isFinalTarget: !usesZ,
            label: "Thoát cạnh phải HW ở tốc độ L (chiều +)",
            detail:
              "Đang đứng trên HW (HW=1), chạy thuận tốc độ L rời cạnh xuống phải của HW.",
          },
          ...(usesZ ? [finishZ(1)] : []),
        ];
      }
      return [
        {
          id: "find_hw",
          dir: -1,
          speed: "H",
          until: "HW_RIGHT_RISING",
          failOnNot: true,
          isFinalTarget: false,
          label: "Chạy nghịch tốc độ cao H tìm cảm biến HW",
          detail: `Chạy nghịch tốc độ H = ${H} mm/s tìm cạnh phải HW (lưu ý: không đảo chiều nếu chạm NOT).`,
        },
        {
          id: "exit_hw_right",
          dir: 1,
          speed: "L",
          until: "HW_RIGHT_FALLING",
          isFinalTarget: !usesZ,
          label: "Đảo chiều chạy thuận tốc độ L thoát cạnh phải HW",
          detail:
            "Gặp cạnh phải HW → đảo chiều chạy thuận tốc độ L thoát cạnh xuống phải HW.",
        },
        ...(usesZ ? [finishZ(1)] : []),
      ];
    }

    // ================= 6 & 22: HW 1 phía (vào cạnh phải theo chiều -) =================
    case 6: {
      if (onHW) {
        return [
          {
            id: "leave_hw_right",
            dir: 1,
            speed: "H",
            until: "HW_RIGHT_FALLING",
            isFinalTarget: false,
            label: "Chạy thuận tốc độ H thoát khỏi cạnh phải HW",
            detail:
              "Đang đứng trên HW (HW=1), chạy thuận tốc độ H rời khỏi cạnh phải HW.",
          },
          {
            id: "enter_hw_right",
            dir: -1,
            speed: "L",
            until: "HW_RIGHT_RISING",
            isFinalTarget: !usesZ,
            label: "Đảo chiều chạy nghịch tốc độ L vào cạnh phải HW",
            detail: "Chạy nghịch tốc độ L tiến vào cạnh lên phải của HW.",
          },
          ...(usesZ ? [finishZ(-1)] : []),
        ];
      }
      return [
        {
          id: "enter_hw_right",
          dir: -1,
          speed: "L",
          until: "HW_RIGHT_RISING",
          failOnNot: true,
          isFinalTarget: !usesZ,
          label: "Chạy nghịch tốc độ thấp L dò cạnh lên phải HW",
          detail: `Xuất phát với HW=0, chạy nghịch tốc độ L = ${L} mm/s tiến vào cạnh lên phải của HW.`,
        },
        ...(usesZ ? [finishZ(-1)] : []),
      ];
    }

    // ================= 7 & 23: Thuận tìm HW (đảo POT), thoát cạnh trái (-) =================
    case 7: {
      if (onHW) {
        return [
          {
            id: "exit_hw_left",
            dir: -1,
            speed: "L",
            until: "HW_LEFT_FALLING",
            isFinalTarget: !usesZ,
            label: "Đang trên HW: Chạy nghịch tốc độ L thoát cạnh trái",
            detail:
              "HW=1 lúc xuất phát → chạy nghịch tốc độ L rời cạnh xuống trái HW.",
          },
          ...(usesZ ? [finishZ(-1)] : []),
        ];
      }
      if (isLeftOfHW) {
        return [
          {
            id: "find_hw",
            dir: 1,
            speed: "H",
            until: "HW_LEFT_RISING",
            isFinalTarget: false,
            label: "Chạy thuận tốc độ cao H tìm cạnh trái HW",
            detail:
              "Xuất phát bên trái HW → chạy thuận tốc độ H gặp cạnh lên trái của HW.",
          },
          {
            id: "exit_hw_left",
            dir: -1,
            speed: "L",
            until: "HW_LEFT_FALLING",
            isFinalTarget: !usesZ,
            label: "Đảo chiều chạy nghịch tốc độ L thoát cạnh trái HW",
            detail: "Đảo chiều chạy nghịch tốc độ L qua cạnh xuống trái HW.",
          },
          ...(usesZ ? [finishZ(-1)] : []),
        ];
      }
      // Bên phải HW -> đâm POT -> đảo chiều qua HW -> quay lại bắt chính xác cạnh trái
      return [
        ...(onPOT
          ? []
          : [
              {
                id: "hit_pot",
                dir: 1,
                speed: "H",
                until: "POT_RISING",
                isFinalTarget: false,
                label: "Chạy thuận tốc độ H chạm công tắc POT",
                detail:
                  "Xuất phát bên phải HW → chạy thuận không thấy HW, chạm POT để tự động đảo chiều.",
              },
            ]),
        {
          id: "pass_hw_left",
          dir: -1,
          speed: "H",
          until: "HW_LEFT_FALLING",
          isFinalTarget: false,
          label: "Đảo chiều chạy nghịch tốc độ H băng qua HW",
          detail:
            "Chạy nghịch tốc độ cao H đi xuyên qua HW sang phía trái (vượt qua cạnh xuống trái).",
        },
        {
          id: "reenter_hw_left",
          dir: 1,
          speed: "L",
          until: "HW_LEFT_RISING",
          isFinalTarget: false,
          label: "Đảo chiều chạy thuận tốc độ L chạm lại cạnh trái HW",
          detail:
            "Hãm tốc và quay đầu chạy thuận tốc độ L chạm vào cạnh trái HW để chuẩn bị chốt cạnh chính xác.",
        },
        {
          id: "exit_hw_left",
          dir: -1,
          speed: "L",
          until: "HW_LEFT_FALLING",
          isFinalTarget: !usesZ,
          label: "Chạy nghịch tốc độ L thoát cạnh xuống trái HW",
          detail: "Đảo chiều chạy nghịch tốc độ L rời khỏi cạnh trái HW.",
        },
        ...(usesZ ? [finishZ(-1)] : []),
      ];
    }

    // ================= 8 & 24: Thuận tìm HW (đảo POT), vào cạnh trái (+) =================
    case 8: {
      if (onHW) {
        return [
          {
            id: "leave_hw_left",
            dir: -1,
            speed: "H",
            until: "HW_LEFT_FALLING",
            isFinalTarget: false,
            label: "Đang trên HW: Chạy nghịch H thoát cạnh trái HW",
            detail:
              "HW=1 lúc xuất phát → chạy nghịch tốc độ H lùi ra khỏi cạnh trái HW.",
          },
          {
            id: "enter_hw_left",
            dir: 1,
            speed: "L",
            until: "HW_LEFT_RISING",
            isFinalTarget: !usesZ,
            label: "Đảo chiều chạy thuận tốc độ L vào cạnh trái HW",
            detail: "Chạy thuận tốc độ L tiến vào cạnh lên trái HW.",
          },
          ...(usesZ ? [finishZ(1)] : []),
        ];
      }
      if (isLeftOfHW) {
        return [
          {
            id: "find_hw",
            dir: 1,
            speed: "H",
            until: "HW_LEFT_RISING",
            isFinalTarget: false,
            label: "Chạy thuận tốc độ H chạm cạnh trái HW",
            detail:
              "Xuất phát bên trái HW → chạy thuận tốc độ H phát hiện cạnh trái HW.",
          },
          {
            id: "back_off_hw",
            dir: -1,
            speed: "L",
            until: "HW_LEFT_FALLING",
            isFinalTarget: false,
            label: "Lùi nghịch tốc độ L ra khỏi cạnh trái HW",
            detail:
              "Giảm tốc lùi về bên trái cạnh HW để chuẩn bị tiếp cận chính xác ở tốc độ bò.",
          },
          {
            id: "enter_hw_left",
            dir: 1,
            speed: "L",
            until: "HW_LEFT_RISING",
            isFinalTarget: !usesZ,
            label: "Tiến thuận tốc độ L bắt cạnh lên trái HW",
            detail: "Tiến thuận tốc độ L bước vào cạnh lên trái HW.",
          },
          ...(usesZ ? [finishZ(1)] : []),
        ];
      }
      // Bên phải HW
      return [
        ...(onPOT
          ? []
          : [
              {
                id: "hit_pot",
                dir: 1,
                speed: "H",
                until: "POT_RISING",
                isFinalTarget: false,
                label: "Chạy thuận tốc độ H chạm công tắc POT",
                detail:
                  "Xuất phát bên phải HW → chạy thuận chạm POT để tự động đảo chiều.",
              },
            ]),
        {
          id: "pass_hw_left",
          dir: -1,
          speed: "H",
          until: "HW_LEFT_FALLING",
          isFinalTarget: false,
          label: "Đảo chiều chạy nghịch tốc độ H xuyên qua HW sang trái",
          detail:
            "Chạy nghịch tốc độ cao H băng qua toàn bộ cam HW sang phía âm của cạnh trái.",
        },
        {
          id: "enter_hw_left",
          dir: 1,
          speed: "L",
          until: "HW_LEFT_RISING",
          isFinalTarget: !usesZ,
          label: "Đảo chiều chạy thuận tốc độ L bắt cạnh lên trái HW",
          detail: "Chạy thuận tốc độ L bước vào cạnh lên trái HW.",
        },
        ...(usesZ ? [finishZ(1)] : []),
      ];
    }

    // ================= 9 & 25: Thuận tìm HW (đảo POT), vào cạnh phải (-) =================
    case 9: {
      if (onHW) {
        return [
          {
            id: "leave_hw_right",
            dir: 1,
            speed: "H",
            until: "HW_RIGHT_FALLING",
            isFinalTarget: false,
            label: "Đang trên HW: Chạy thuận tốc độ H thoát cạnh phải",
            detail:
              "HW=1 lúc xuất phát → chạy thuận tốc độ H vượt qua cạnh phải HW.",
          },
          {
            id: "enter_hw_right",
            dir: -1,
            speed: "L",
            until: "HW_RIGHT_RISING",
            isFinalTarget: !usesZ,
            label: "Đảo chiều chạy nghịch tốc độ L vào cạnh phải HW",
            detail: "Chạy nghịch tốc độ L bước vào cạnh lên phải HW.",
          },
          ...(usesZ ? [finishZ(-1)] : []),
        ];
      }
      if (isLeftOfHW) {
        return [
          {
            id: "cross_hw_right",
            dir: 1,
            speed: "H",
            until: "HW_RIGHT_FALLING",
            isFinalTarget: false,
            label: "Chạy thuận tốc độ H băng qua cạnh phải HW",
            detail:
              "Xuất phát bên trái HW → chạy thuận tốc độ cao H xuyên qua HW sang cạnh phải.",
          },
          {
            id: "enter_hw_right",
            dir: -1,
            speed: "L",
            until: "HW_RIGHT_RISING",
            isFinalTarget: !usesZ,
            label: "Đảo chiều chạy nghịch tốc độ L vào cạnh phải HW",
            detail:
              "Giảm tốc đảo chiều chạy nghịch tốc độ L tiến vào cạnh lên phải HW.",
          },
          ...(usesZ ? [finishZ(-1)] : []),
        ];
      }
      // Bên phải HW
      return [
        ...(onPOT
          ? []
          : [
              {
                id: "hit_pot",
                dir: 1,
                speed: "H",
                until: "POT_RISING",
                isFinalTarget: false,
                label: "Chạy thuận tốc độ H chạm công tắc POT",
                detail:
                  "Xuất phát bên phải HW → chạy thuận chạm POT để tự động đảo chiều.",
              },
            ]),
        {
          id: "find_hw_right",
          dir: -1,
          speed: "H",
          until: "HW_RIGHT_RISING",
          isFinalTarget: false,
          label: "Đảo chiều chạy nghịch H chạm cạnh phải HW",
          detail: "Chạy nghịch tốc độ H quay về gặp cạnh phải HW.",
        },
        {
          id: "back_right_hw",
          dir: 1,
          speed: "L",
          until: "HW_RIGHT_FALLING",
          isFinalTarget: false,
          label: "Nhích thuận tốc độ L rời cạnh phải HW",
          detail: "Lùi nhẹ sang phải ở tốc độ L thoát khỏi cạnh phải HW.",
        },
        {
          id: "enter_hw_right",
          dir: -1,
          speed: "L",
          until: "HW_RIGHT_RISING",
          isFinalTarget: !usesZ,
          label: "Chạy nghịch tốc độ L bắt cạnh lên phải HW",
          detail: "Tiến nghịch tốc độ L bước vào cạnh lên phải HW.",
        },
        ...(usesZ ? [finishZ(-1)] : []),
      ];
    }

    // ================= 10 & 26: Thuận tìm HW (đảo POT), thoát cạnh phải (+) =================
    case 10: {
      if (onHW) {
        return [
          {
            id: "exit_hw_right",
            dir: 1,
            speed: "L",
            until: "HW_RIGHT_FALLING",
            isFinalTarget: !usesZ,
            label: "Đang trên HW: Chạy thuận tốc độ L thoát cạnh phải",
            detail:
              "HW=1 lúc xuất phát → chạy thuận tốc độ L thoát qua cạnh xuống phải HW.",
          },
          ...(usesZ ? [finishZ(1)] : []),
        ];
      }
      if (isLeftOfHW) {
        return [
          {
            id: "hit_hw_left",
            dir: 1,
            speed: "H",
            until: "HW_LEFT_RISING",
            isFinalTarget: false,
            label: "Chạy thuận tốc độ H đến cạnh trái HW",
            detail:
              "Xuất phát bên trái HW → chạy thuận tốc độ cao H tiếp cận cam HW.",
          },
          {
            id: "exit_hw_right",
            dir: 1,
            speed: "L",
            until: "HW_RIGHT_FALLING",
            isFinalTarget: !usesZ,
            label: "Giảm xuống tốc độ L xuyên qua và thoát cạnh phải HW",
            detail:
              "Khi ở trên HW, giảm tốc xuống L đi xuyên qua và thoát cạnh xuống phải HW.",
          },
          ...(usesZ ? [finishZ(1)] : []),
        ];
      }
      // Bên phải HW
      return [
        ...(onPOT
          ? []
          : [
              {
                id: "hit_pot",
                dir: 1,
                speed: "H",
                until: "POT_RISING",
                isFinalTarget: false,
                label: "Chạy thuận tốc độ H chạm công tắc POT",
                detail:
                  "Xuất phát bên phải HW → chạy thuận chạm POT để tự động đảo chiều.",
              },
            ]),
        {
          id: "find_hw_right",
          dir: -1,
          speed: "H",
          until: "HW_RIGHT_RISING",
          isFinalTarget: false,
          label: "Đảo chiều chạy nghịch H gặp cạnh phải HW",
          detail: "Chạy nghịch tốc độ cao H quay về chạm cạnh phải HW.",
        },
        {
          id: "exit_hw_right",
          dir: 1,
          speed: "L",
          until: "HW_RIGHT_FALLING",
          isFinalTarget: !usesZ,
          label: "Đảo chiều chạy thuận L thoát cạnh xuống phải HW",
          detail: "Đảo chiều chạy thuận tốc độ L rời khỏi cạnh xuống phải HW.",
        },
        ...(usesZ ? [finishZ(1)] : []),
      ];
    }

    // ================= 11 & 27: Nghịch tìm HW (đảo NOT), thoát cạnh phải (+) =================
    case 11: {
      if (onHW) {
        return [
          {
            id: "exit_hw_right",
            dir: 1,
            speed: "L",
            until: "HW_RIGHT_FALLING",
            isFinalTarget: !usesZ,
            label: "Đang trên HW: Chạy thuận tốc độ L thoát cạnh phải",
            detail:
              "HW=1 lúc xuất phát → chạy thuận tốc độ L rời cạnh xuống phải HW.",
          },
          ...(usesZ ? [finishZ(1)] : []),
        ];
      }
      if (isRightOfHW) {
        return [
          {
            id: "find_hw",
            dir: -1,
            speed: "H",
            until: "HW_RIGHT_RISING",
            isFinalTarget: false,
            label: "Chạy nghịch tốc độ cao H tìm cạnh phải HW",
            detail:
              "Xuất phát bên phải HW → chạy nghịch tốc độ H gặp cạnh lên phải của HW.",
          },
          {
            id: "exit_hw_right",
            dir: 1,
            speed: "L",
            until: "HW_RIGHT_FALLING",
            isFinalTarget: !usesZ,
            label: "Đảo chiều chạy thuận tốc độ L thoát cạnh phải HW",
            detail: "Đảo chiều chạy thuận tốc độ L qua cạnh xuống phải HW.",
          },
          ...(usesZ ? [finishZ(1)] : []),
        ];
      }
      // Bên trái HW -> chạm NOT đảo chiều
      return [
        ...(onNOT
          ? []
          : [
              {
                id: "hit_not",
                dir: -1,
                speed: "H",
                until: "NOT_RISING",
                isFinalTarget: false,
                label: "Chạy nghịch tốc độ H chạm công tắc NOT",
                detail:
                  "Xuất phát bên trái HW → chạy nghịch chạm NOT để tự động đảo chiều.",
              },
            ]),
        {
          id: "pass_hw_right",
          dir: 1,
          speed: "H",
          until: "HW_RIGHT_FALLING",
          isFinalTarget: false,
          label: "Đảo chiều chạy thuận tốc độ H băng qua HW",
          detail: "Chạy thuận tốc độ H xuyên qua HW thoát khỏi cạnh phải.",
        },
        {
          id: "reenter_hw_right",
          dir: -1,
          speed: "L",
          until: "HW_RIGHT_RISING",
          isFinalTarget: false,
          label: "Đảo chiều chạy nghịch tốc độ L vào lại cạnh phải HW",
          detail: "Quay đầu chạy nghịch tốc độ L chạm lại cạnh phải HW.",
        },
        {
          id: "exit_hw_right",
          dir: 1,
          speed: "L",
          until: "HW_RIGHT_FALLING",
          isFinalTarget: !usesZ,
          label: "Chạy thuận tốc độ L thoát cạnh xuống phải HW",
          detail: "Đảo chiều chạy thuận tốc độ L thoát cạnh xuống phải HW.",
        },
        ...(usesZ ? [finishZ(1)] : []),
      ];
    }

    // ================= 12 & 28: Nghịch tìm HW (đảo NOT), vào cạnh phải (-) =================
    case 12: {
      if (onHW) {
        return [
          {
            id: "leave_hw_right",
            dir: 1,
            speed: "H",
            until: "HW_RIGHT_FALLING",
            isFinalTarget: false,
            label: "Đang trên HW: Chạy thuận H thoát cạnh phải HW",
            detail:
              "HW=1 lúc xuất phát → chạy thuận tốc độ H rời khỏi cạnh phải HW.",
          },
          {
            id: "enter_hw_right",
            dir: -1,
            speed: "L",
            until: "HW_RIGHT_RISING",
            isFinalTarget: !usesZ,
            label: "Đảo chiều chạy nghịch tốc độ L vào cạnh phải HW",
            detail: "Chạy nghịch tốc độ L bước vào cạnh lên phải HW.",
          },
          ...(usesZ ? [finishZ(-1)] : []),
        ];
      }
      if (isRightOfHW) {
        return [
          {
            id: "find_hw",
            dir: -1,
            speed: "H",
            until: "HW_RIGHT_RISING",
            isFinalTarget: false,
            label: "Chạy nghịch tốc độ H chạm cạnh phải HW",
            detail:
              "Xuất phát bên phải HW → chạy nghịch tốc độ H phát hiện cạnh phải HW.",
          },
          {
            id: "back_off_hw",
            dir: 1,
            speed: "L",
            until: "HW_RIGHT_FALLING",
            isFinalTarget: false,
            label: "Nhích thuận tốc độ L ra khỏi cạnh phải HW",
            detail:
              "Lùi nhẹ sang phải ở tốc độ L để chuẩn bị tiếp cận chính xác cạnh phải.",
          },
          {
            id: "enter_hw_right",
            dir: -1,
            speed: "L",
            until: "HW_RIGHT_RISING",
            isFinalTarget: !usesZ,
            label: "Chạy nghịch tốc độ L bắt cạnh lên phải HW",
            detail: "Chạy nghịch tốc độ L bước vào cạnh lên phải HW.",
          },
          ...(usesZ ? [finishZ(-1)] : []),
        ];
      }
      return [
        ...(onNOT
          ? []
          : [
              {
                id: "hit_not",
                dir: -1,
                speed: "H",
                until: "NOT_RISING",
                isFinalTarget: false,
                label: "Chạy nghịch tốc độ H chạm công tắc NOT",
                detail:
                  "Xuất phát bên trái HW → chạy nghịch chạm NOT để tự động đảo chiều.",
              },
            ]),
        {
          id: "pass_hw_right",
          dir: 1,
          speed: "H",
          until: "HW_RIGHT_FALLING",
          isFinalTarget: false,
          label: "Đảo chiều chạy thuận tốc độ H băng qua HW sang phải",
          detail:
            "Chạy thuận tốc độ H xuyên qua cam HW sang phía dương của cạnh phải.",
        },
        {
          id: "enter_hw_right",
          dir: -1,
          speed: "L",
          until: "HW_RIGHT_RISING",
          isFinalTarget: !usesZ,
          label: "Đảo chiều chạy nghịch tốc độ L bắt cạnh lên phải HW",
          detail: "Chạy nghịch tốc độ L bước vào cạnh lên phải HW.",
        },
        ...(usesZ ? [finishZ(-1)] : []),
      ];
    }

    // ================= 13 & 29: Nghịch tìm HW (đảo NOT), vào cạnh trái (+) =================
    case 13: {
      if (onHW) {
        return [
          {
            id: "leave_hw_left",
            dir: -1,
            speed: "H",
            until: "HW_LEFT_FALLING",
            isFinalTarget: false,
            label: "Đang trên HW: Chạy nghịch tốc độ H thoát cạnh trái",
            detail:
              "HW=1 lúc xuất phát → chạy nghịch tốc độ H vượt qua cạnh trái HW.",
          },
          {
            id: "enter_hw_left",
            dir: 1,
            speed: "L",
            until: "HW_LEFT_RISING",
            isFinalTarget: !usesZ,
            label: "Đảo chiều chạy thuận tốc độ L vào cạnh trái HW",
            detail: "Chạy thuận tốc độ L bước vào cạnh lên trái HW.",
          },
          ...(usesZ ? [finishZ(1)] : []),
        ];
      }
      if (isRightOfHW) {
        return [
          {
            id: "cross_hw_left",
            dir: -1,
            speed: "H",
            until: "HW_LEFT_FALLING",
            isFinalTarget: false,
            label: "Chạy nghịch tốc độ H băng qua cạnh trái HW",
            detail:
              "Xuất phát bên phải HW → chạy nghịch tốc độ cao H xuyên qua HW sang cạnh trái.",
          },
          {
            id: "enter_hw_left",
            dir: 1,
            speed: "L",
            until: "HW_LEFT_RISING",
            isFinalTarget: !usesZ,
            label: "Đảo chiều chạy thuận tốc độ L vào cạnh trái HW",
            detail:
              "Giảm tốc đảo chiều chạy thuận tốc độ L tiến vào cạnh lên trái HW.",
          },
          ...(usesZ ? [finishZ(1)] : []),
        ];
      }
      return [
        ...(onNOT
          ? []
          : [
              {
                id: "hit_not",
                dir: -1,
                speed: "H",
                until: "NOT_RISING",
                isFinalTarget: false,
                label: "Chạy nghịch tốc độ H chạm công tắc NOT",
                detail:
                  "Xuất phát bên trái HW → chạy nghịch chạm NOT để tự động đảo chiều.",
              },
            ]),
        {
          id: "find_hw_left",
          dir: 1,
          speed: "H",
          until: "HW_LEFT_RISING",
          isFinalTarget: false,
          label: "Đảo chiều chạy thuận H chạm cạnh trái HW",
          detail: "Chạy thuận tốc độ H quay về gặp cạnh trái HW.",
        },
        {
          id: "back_left_hw",
          dir: -1,
          speed: "L",
          until: "HW_LEFT_FALLING",
          isFinalTarget: false,
          label: "Nhích nghịch tốc độ L rời cạnh trái HW",
          detail: "Lùi nhẹ sang trái ở tốc độ L thoát khỏi cạnh trái HW.",
        },
        {
          id: "enter_hw_left",
          dir: 1,
          speed: "L",
          until: "HW_LEFT_RISING",
          isFinalTarget: !usesZ,
          label: "Chạy thuận tốc độ L bắt cạnh lên trái HW",
          detail: "Tiến thuận tốc độ L bước vào cạnh lên trái HW.",
        },
        ...(usesZ ? [finishZ(1)] : []),
      ];
    }

    // ================= 14 & 30: Nghịch tìm HW (đảo NOT), thoát cạnh trái (-) =================
    case 14: {
      if (onHW) {
        return [
          {
            id: "exit_hw_left",
            dir: -1,
            speed: "L",
            until: "HW_LEFT_FALLING",
            isFinalTarget: !usesZ,
            label: "Đang trên HW: Chạy nghịch tốc độ L thoát cạnh trái",
            detail:
              "HW=1 lúc xuất phát → chạy nghịch tốc độ L thoát qua cạnh xuống trái HW.",
          },
          ...(usesZ ? [finishZ(-1)] : []),
        ];
      }
      if (isRightOfHW) {
        return [
          {
            id: "hit_hw_right",
            dir: -1,
            speed: "H",
            until: "HW_RIGHT_RISING",
            isFinalTarget: false,
            label: "Chạy nghịch tốc độ H đến cạnh phải HW",
            detail:
              "Xuất phát bên phải HW → chạy nghịch tốc độ cao H tiếp cận cam HW.",
          },
          {
            id: "exit_hw_left",
            dir: -1,
            speed: "L",
            until: "HW_LEFT_FALLING",
            isFinalTarget: !usesZ,
            label: "Giảm xuống tốc độ L xuyên qua và thoát cạnh trái HW",
            detail:
              "Khi ở trên HW, giảm tốc xuống L đi xuyên qua và thoát cạnh xuống trái HW.",
          },
          ...(usesZ ? [finishZ(-1)] : []),
        ];
      }
      return [
        ...(onNOT
          ? []
          : [
              {
                id: "hit_not",
                dir: -1,
                speed: "H",
                until: "NOT_RISING",
                isFinalTarget: false,
                label: "Chạy nghịch tốc độ H chạm công tắc NOT",
                detail:
                  "Xuất phát bên trái HW → chạy nghịch chạm NOT để tự động đảo chiều.",
              },
            ]),
        {
          id: "find_hw_left",
          dir: 1,
          speed: "H",
          until: "HW_LEFT_RISING",
          isFinalTarget: false,
          label: "Đảo chiều chạy thuận H gặp cạnh trái HW",
          detail: "Chạy thuận tốc độ cao H quay về chạm cạnh trái HW.",
        },
        {
          id: "exit_hw_left",
          dir: -1,
          speed: "L",
          until: "HW_LEFT_FALLING",
          isFinalTarget: !usesZ,
          label: "Đảo chiều chạy nghịch L thoát cạnh xuống trái HW",
          detail: "Đảo chiều chạy nghịch tốc độ L rời khỏi cạnh xuống trái HW.",
        },
        ...(usesZ ? [finishZ(-1)] : []),
      ];
    }

    // ================= 33: Chỉ xung Z chiều nghịch (-) =================
    case 33:
      return [finishZ(-1)];

    // ================= 34: Chỉ xung Z chiều thuận (+) =================
    case 34:
      return [finishZ(1)];

    default:
      return [finishZ(1)];
  }
}
