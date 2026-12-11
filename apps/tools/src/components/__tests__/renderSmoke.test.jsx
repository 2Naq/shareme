import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import MathRendererBlock, { MathRenderInline } from "../MathRenderer";
import ServoAxisCalculator from "../tools/ServoAxisCalculator";
import Vd3eHomingSimulator from "../tools/Vd3eHomingSimulator";
import PidSimulator from "../tools/PidSimulator";
import AnalogScaling from "../tools/AnalogScaling";
import VoltageDropCalculator from "../tools/VoltageDropCalculator";
import WeconModbusMap from "../tools/WeconModbusMap";

describe("UI render smoke tests (no runtime throw on initial render)", () => {
  it("renders MathRendererBlock and MathRenderInline cleanly", () => {
    const blockHtml = renderToStaticMarkup(
      <MathRendererBlock formula={String.raw`N = \frac{10}{2}`} />,
    );
    const inlineHtml = renderToStaticMarkup(
      <MathRenderInline text={String.raw`Bước vít $P_b = 10\text{ mm}$`} />,
    );
    expect(blockHtml).toContain("N =");
    expect(inlineHtml).toContain("Bước vít");
  });

  it("renders all shareable tool components without throwing", () => {
    const tools = [
      <ServoAxisCalculator key="servo" />,
      <Vd3eHomingSimulator key="homing" />,
      <PidSimulator key="pid" />,
      <AnalogScaling key="analog" />,
      <VoltageDropCalculator key="vdrop" />,
      <WeconModbusMap key="modbus" />,
    ];

    for (const element of tools) {
      const html = renderToStaticMarkup(
        <MemoryRouter initialEntries={["/tools/test"]}>{element}</MemoryRouter>,
      );
      expect(html.length).toBeGreaterThan(100);
    }
  });
});
