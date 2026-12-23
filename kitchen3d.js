/**
 * Skywood Interior Solutions × Welkin Industries
 * Zero-dependency Parametric 3D Modular Kitchen Viewer & Layout Data Engine
 *
 * Renders all 5 estimator layouts (Straight, L-Shape, Parallel, U-Shape, Island)
 * using an HTML5 Canvas perspective 3D renderer with depth-sorted shaded faces,
 * touch/mouse orbit & zoom, camera presets, hardware X-ray cutaway mode, and
 * real-time PNG snapshot export. Works offline, via file://, and on mobile.
 */
(() => {
  'use strict';

  const FINISH_PALETTES = {
    laminate: {
      label: 'Laminate',
      baseFront: '#C8A985',
      baseSide: '#A98B68',
      baseTop: '#D9BE9D',
      wallFront: '#EFEAE1',
      wallSide: '#DDD5C8',
      wallTop: '#F6F2EB',
      tallFront: '#B69672',
      tallSide: '#9A7B58',
      counter: '#E7E1D6',
      counterEdge: '#C9C0B1',
      plinth: '#3A342E',
      handle: '#6E5136',
      islandFront: '#C2A37F',
      sheen: 0.14
    },
    acrylic: {
      label: 'High-Gloss Acrylic',
      baseFront: '#DDD6CA',
      baseSide: '#C1B8AA',
      baseTop: '#EDE7DE',
      wallFront: '#F8F6F1',
      wallSide: '#E5E0D7',
      wallTop: '#FFFFFF',
      tallFront: '#6A6560',
      tallSide: '#514D49',
      counter: '#EFECE6',
      counterEdge: '#CFC8BC',
      plinth: '#2A2724',
      handle: '#9A633A',
      islandFront: '#D8D1C5',
      sheen: 0.34
    },
    'pu-veneer': {
      label: 'PU / Veneer',
      baseFront: '#7D583B',
      baseSide: '#5E4029',
      baseTop: '#956D4D',
      wallFront: '#E7DFD3',
      wallSide: '#CEC4B5',
      wallTop: '#F3EDE4',
      tallFront: '#69472E',
      tallSide: '#4E3421',
      counter: '#DDD4C6',
      counterEdge: '#B8AD9B',
      plinth: '#231D18',
      handle: '#C99864',
      islandFront: '#745035',
      sheen: 0.22
    }
  };

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const n = parseInt(clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function shadeColor(hex, factor, alpha = 1) {
    const [r, g, b] = hexToRgb(hex);
    const rr = Math.max(0, Math.min(255, Math.round(r * factor)));
    const gg = Math.max(0, Math.min(255, Math.round(g * factor)));
    const bb = Math.max(0, Math.min(255, Math.round(b * factor)));
    return alpha < 1 ? `rgba(${rr},${gg},${bb},${alpha})` : `rgb(${rr},${gg},${bb})`;
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  /**
   * Computes realistic parametric architectural layout dimensions and cabinet
   * module counts from estimator inputs (layout ID + approx cabinet area sq ft).
   */
  function computeLayoutData(config) {
    const { layout, sqft, pack } = config;
    const runningFtRaw = Math.max(7, sqft / 9.2);
    const hasCornerHw = pack === 'complete';
    const hasProDrawers = pack === 'softclose' || pack === 'complete';

    let mainFt = 10;
    let wingLeftFt = 0;
    let wingRightFt = 0;
    let parallelFt = 0;
    let islandFt = 0;
    let islandDepth = 2.6;
    let footprintW = 10;
    let footprintD = 7;
    let cornerUnits = 0;
    let tallUnits = sqft >= 70 ? 1 : 0;

    if (layout === 'straight') {
      mainFt = clamp(Math.round(runningFtRaw * 2) / 2, 7, 17);
      footprintW = mainFt;
      footprintD = 5.5;
      cornerUnits = 0;
    } else if (layout === 'l-shape') {
      mainFt = clamp(Math.round(runningFtRaw * 0.58 * 2) / 2, 7, 13.5);
      wingLeftFt = clamp(Math.round(runningFtRaw * 0.42 * 2) / 2, 5.5, 10.5);
      footprintW = mainFt;
      footprintD = wingLeftFt;
      cornerUnits = 1;
    } else if (layout === 'parallel') {
      parallelFt = clamp(Math.round((runningFtRaw / 2) * 2) / 2, 6.5, 12.5);
      mainFt = parallelFt;
      footprintW = parallelFt;
      footprintD = 8.2; // 2ft + 4.2ft walkway + 2ft
      cornerUnits = 0;
    } else if (layout === 'u-shape') {
      mainFt = clamp(Math.round(runningFtRaw * 0.4 * 2) / 2, 8.5, 13);
      const wing = clamp(Math.round(runningFtRaw * 0.3 * 2) / 2, 6, 9.5);
      wingLeftFt = wing;
      wingRightFt = wing;
      footprintW = mainFt;
      footprintD = wing;
      cornerUnits = 2;
    } else if (layout === 'island') {
      mainFt = clamp(Math.round(runningFtRaw * 0.64 * 2) / 2, 10, 15.5);
      islandFt = clamp(Math.round(runningFtRaw * 0.36 * 2) / 2, 5.5, 8.5);
      islandDepth = 2.8;
      footprintW = mainFt;
      footprintD = 9.0; // back 2ft + 4.2ft aisle + 2.8ft island
      cornerUnits = 0;
      tallUnits = sqft >= 110 ? 2 : 1;
    }

    const totalRunningFt = Math.round((
      layout === 'straight' ? mainFt :
      layout === 'l-shape' ? mainFt + wingLeftFt - 1 :
      layout === 'parallel' ? mainFt * 2 :
      layout === 'u-shape' ? mainFt + wingLeftFt + wingRightFt - 2 :
      mainFt + islandFt
    ) * 10) / 10;

    const baseModules = Math.max(3, Math.round(totalRunningFt / 2.2));
    const wallModules = Math.max(2, Math.round((mainFt - tallUnits * 2 - 2.4) / 2.1) + (wingLeftFt ? Math.round((wingLeftFt - 2) / 2.2) : 0) + (wingRightFt ? Math.round((wingRightFt - 2) / 2.2) : 0));
    const drawerModules = hasProDrawers ? Math.max(3, Math.round(baseModules * 0.6)) : Math.max(2, Math.round(baseModules * 0.4));

    const hardwareSummary =
      pack === 'complete' ? 'Magic Corner + Welkin Tall Pantry + Soft-Close' :
      pack === 'softclose' ? 'Soft-Close Tandem Drawers + Gas Stays' :
      'Essential SS 304 Baskets & Hinges';

    return {
      layout,
      sqft,
      pack,
      mainFt,
      wingLeftFt,
      wingRightFt,
      parallelFt,
      islandFt,
      islandDepth,
      footprintW,
      footprintD,
      totalRunningFt,
      baseModules,
      wallModules,
      drawerModules,
      cornerUnits,
      tallUnits,
      hasCornerHw,
      hasProDrawers,
      heightFt: 7.4,
      counterHeightFt: 2.85,
      hardwareSummary
    };
  }

  /**
   * Builds a list of axis-aligned 3D boxes + decorative lines representing the
   * configured modular kitchen centered around the world origin (0, y, 0).
   */
  function buildKitchenScene(data, palette, xray) {
    const boxes = [];
    const lines = [];
    const labels = [];

    const addBox = (x, y, z, w, h, d, colors, alpha = 1, tag = '') => {
      boxes.push({
        x, y, z, w, h, d,
        colors,
        alpha,
        tag
      });
    };

    const addLine = (a, b, color, width = 1.2, dash = null) => {
      lines.push({ a, b, color, width, dash });
    };

    const addLabel = (pos, text, tone = 'dim') => {
      labels.push({ pos, text, tone });
    };

    const stdColors = (front, side, top) => ({
      px: side, nx: side, py: top, ny: side, pz: front, nz: side
    });

    const W = data.footprintW;
    const D = data.footprintD;
    const cx = -W / 2;
    const cz = -D / 2;
    const wallH = 9.0;
    const baseD = 2.0;
    const plinthH = 0.34;
    const baseH = 2.38;
    const counterY = plinthH + baseH; // 2.72
    const counterT = 0.14;
    const counterTopY = counterY + counterT; // 2.86
    const wallCabY = 4.95;
    const wallCabH = 2.35;
    const wallCabD = 1.15;
    const tallH = wallCabY + wallCabH; // 7.3

    const doorAlpha = xray ? 0.28 : 1;
    const baseCabCol = stdColors(palette.baseFront, palette.baseSide, palette.baseTop);
    const wallCabCol = stdColors(palette.wallFront, palette.wallSide, palette.wallTop);
    const tallCol = stdColors(palette.tallFront, palette.tallSide, palette.baseTop);
    const counterCol = stdColors(palette.counter, palette.counterEdge, palette.counter);
    const plinthCol = stdColors(palette.plinth, palette.plinth, palette.plinth);
    const steelCol = stdColors('#A8B0B5', '#879197', '#CFD6DA');
    const darkMetal = stdColors('#2B2927', '#1E1C1A', '#3D3A37');
    const glowCol = stdColors('#FBE6BF', '#F7D9A2', '#FFF4DC');

    // Architectural floor slab & subtle tile grid
    const padX = 2.2;
    const padZ = 2.2;
    addBox(cx - padX / 2, -0.22, cz - padZ / 2, W + padX, 0.22, D + padZ,
      stdColors('#E8E1D5', '#DCD3C4', '#F1EBE1'), 1, 'floor');

    for (let gx = Math.ceil(cx - padX / 2); gx <= cx + W + padX / 2; gx += 2) {
      addLine([gx, 0.004, cz - padZ / 2], [gx, 0.004, cz + D + padZ / 2], 'rgba(30,27,24,0.06)', 0.9);
    }
    for (let gz = Math.ceil(cz - padZ / 2); gz <= cz + D + padZ / 2; gz += 2) {
      addLine([cx - padX / 2, 0.004, gz], [cx + W + padX / 2, 0.004, gz], 'rgba(30,27,24,0.06)', 0.9);
    }

    // Architectural backdrop walls
    addBox(cx - 0.28, 0, cz - 0.28, W + 0.56, wallH, 0.26,
      stdColors('#F4EFE6', '#DFD6C7', '#FAF7F2'), 1, 'wall');
    if (data.layout === 'l-shape' || data.layout === 'u-shape') {
      addBox(cx - 0.28, 0, cz - 0.02, 0.26, wallH, D + 0.2,
        stdColors('#EDE6D9', '#E6DEC9', '#FAF7F2'), 1, 'wall');
    }
    if (data.layout === 'u-shape') {
      addBox(cx + W + 0.02, 0, cz - 0.02, 0.26, wallH, D + 0.2,
        stdColors('#EDE6D9', '#DFD6C7', '#FAF7F2'), 1, 'wall');
    }

    // Helper: split a linear cabinet run into doors/drawers with handles + optional x-ray internals
    function addLinearRunZBack(startX, len, isIsland = false, zPos = cz) {
      if (len <= 0.3) return;
      const depth = isIsland ? data.islandDepth : baseD;
      const frontZ = zPos + depth;
      // Plinth
      addBox(startX + 0.06, 0, zPos + 0.14, len - 0.12, plinthH, depth - (isIsland ? 0.28 : 0.24), plinthCol);
      // Cabinet carcass / base body
      addBox(startX, plinthH, zPos, len, baseH, depth, isIsland ? stdColors(palette.islandFront, palette.baseSide, palette.baseTop) : baseCabCol, doorAlpha);
      // Countertop overhang
      const over = isIsland ? 0.12 : 0.06;
      addBox(startX - (isIsland ? 0.14 : 0.04), counterY, zPos - (isIsland ? 0.12 : 0), len + (isIsland ? 0.28 : 0.08), counterT, depth + over, counterCol);
      if (isIsland) {
        // Waterfall stone side cheeks
        addBox(startX - 0.14, 0, zPos - 0.12, 0.16, counterY, depth + over, counterCol);
        addBox(startX + len - 0.02, 0, zPos - 0.12, 0.16, counterY, depth + over, counterCol);
      }

      // Doors/drawers seams & brushed handles
      const mods = Math.max(2, Math.round(len / 2.0));
      const modW = len / mods;
      for (let i = 0; i < mods; i++) {
        const mx = startX + i * modW;
        if (i > 0) {
          addLine([mx, plinthH + 0.04, frontZ + 0.015], [mx, counterY - 0.04, frontZ + 0.015], 'rgba(30,27,24,0.34)', 1.0);
        }
        // Horizontal tandem drawer lines
        if (!isIsland && (i === 1 || (data.hasProDrawers && i % 2 === 1))) {
          const d1 = plinthH + baseH * 0.38;
          const d2 = plinthH + baseH * 0.72;
          addLine([mx + 0.04, d1, frontZ + 0.015], [mx + modW - 0.04, d1, frontZ + 0.015], 'rgba(30,27,24,0.28)', 0.9);
          addLine([mx + 0.04, d2, frontZ + 0.015], [mx + modW - 0.04, d2, frontZ + 0.015], 'rgba(30,27,24,0.28)', 0.9);
          // Handles
          addBox(mx + modW * 0.3, d2 + 0.18, frontZ + 0.01, modW * 0.4, 0.055, 0.045, stdColors(palette.handle, palette.handle, palette.handle));
          addBox(mx + modW * 0.3, d1 + 0.18, frontZ + 0.01, modW * 0.4, 0.055, 0.045, stdColors(palette.handle, palette.handle, palette.handle));
          if (xray) {
            // Tandem stainless drawer baskets inside
            addBox(mx + 0.14, plinthH + 0.16, zPos + 0.2, modW - 0.28, 0.45, depth - 0.35, steelCol, 0.92);
            addBox(mx + 0.14, d1 + 0.1, zPos + 0.2, modW - 0.28, 0.42, depth - 0.35, steelCol, 0.92);
            addBox(mx + 0.14, d2 + 0.1, zPos + 0.2, modW - 0.28, 0.32, depth - 0.35, steelCol, 0.92);
          }
        } else {
          addBox(mx + modW * 0.34, counterY - 0.24, frontZ + 0.01, modW * 0.32, 0.055, 0.045, stdColors(palette.handle, palette.handle, palette.handle));
          if (xray) {
            addBox(mx + 0.18, plinthH + 0.45, zPos + 0.22, modW - 0.36, 0.08, depth - 0.45, steelCol, 0.85);
            addBox(mx + 0.18, plinthH + 1.35, zPos + 0.22, modW - 0.36, 0.08, depth - 0.45, steelCol, 0.85);
          }
        }
      }
    }

    function addTallTower(xPos, zPos = cz) {
      const tw = 2.0;
      addBox(xPos + 0.06, 0, zPos + 0.12, tw - 0.12, plinthH, baseD - 0.2, plinthCol);
      addBox(xPos, plinthH, zPos, tw, tallH - plinthH, baseD, tallCol, xray ? 0.24 : 1, 'tall');
      // Door split
      addLine([xPos + 0.04, counterY, zPos + baseD + 0.015], [xPos + tw - 0.04, counterY, zPos + baseD + 0.015], 'rgba(30,27,24,0.3)', 1.0);
      addBox(xPos + 0.2, 3.1, zPos + baseD + 0.01, 0.06, 1.15, 0.05, stdColors(palette.handle, palette.handle, palette.handle));

      if (xray) {
        // Welkin 6-tier glass & SS tall pantry pull-out inside!
        const trayLevels = [0.7, 1.75, 2.8, 3.85, 4.9, 5.95];
        for (const ly of trayLevels) {
          addBox(xPos + 0.18, ly, zPos + 0.18, tw - 0.36, 0.12, baseD - 0.32, steelCol, 0.95);
        }
        addBox(xPos + tw * 0.48, 0.55, zPos + 0.25, 0.08, 6.2, 0.08, darkMetal, 0.9);
        addLabel([xPos + tw / 2, tallH + 0.42, zPos + baseD / 2], 'Welkin Tall Pantry', 'accent');
      }
    }

    function addBackWallUnits(startX, len, chimneyX) {
      if (len <= 0.4) return;
      // Split wall cabinets around chimney
      const segs = [];
      if (chimneyX !== null && chimneyX > startX + 0.6 && chimneyX + 2.4 < startX + len - 0.6) {
        segs.push([startX, chimneyX - startX - 0.12]);
        segs.push([chimneyX + 2.52, startX + len - (chimneyX + 2.52)]);
      } else {
        segs.push([startX, len]);
      }

      for (const [sx, sw] of segs) {
        if (sw < 0.6) continue;
        addBox(sx, wallCabY, cz, sw, wallCabH, wallCabD, wallCabCol, xray ? 0.3 : 1);
        // Recessed LED glowing strip under cabinet
        addBox(sx + 0.12, wallCabY - 0.045, cz + 0.45, sw - 0.24, 0.045, 0.18, glowCol, 0.95);
        const wm = Math.max(1, Math.round(sw / 2.0));
        const mw = sw / wm;
        for (let i = 1; i < wm; i++) {
          addLine([sx + i * mw, wallCabY + 0.05, cz + wallCabD + 0.015], [sx + i * mw, wallCabY + wallCabH - 0.05, cz + wallCabD + 0.015], 'rgba(30,27,24,0.28)', 0.9);
        }
        if (data.hasProDrawers) {
          addLine([sx + 0.04, wallCabY + wallCabH * 0.5, cz + wallCabD + 0.015], [sx + sw - 0.04, wallCabY + wallCabH * 0.5, cz + wallCabD + 0.015], 'rgba(30,27,24,0.22)', 0.9);
          if (xray) {
            addBox(sx + 0.15, wallCabY + 0.2, cz + wallCabD * 0.48, 0.07, 0.72, 0.07, steelCol, 0.9);
          }
        }
      }

      // Chimney hood over hob
      if (chimneyX !== null) {
        addBox(chimneyX, 5.15, cz + 0.02, 2.4, 0.36, 1.55, darkMetal, 1);
        addBox(chimneyX + 0.7, 5.51, cz + 0.02, 1.0, 3.3, 0.9, darkMetal, 1);
        addBox(chimneyX + 0.18, 5.11, cz + 0.35, 2.04, 0.04, 0.22, glowCol, 0.95);
      }
    }

    function addCooktopAndSink(hobX, sinkX, zPos = cz) {
      // Hob
      addBox(hobX, counterTopY, zPos + 0.35, 2.2, 0.06, 1.32, darkMetal, 1);
      addBox(hobX + 0.35, counterTopY + 0.06, zPos + 0.56, 0.42, 0.04, 0.42, stdColors('#4C4946', '#333', '#5E5B57'));
      addBox(hobX + 1.4, counterTopY + 0.06, zPos + 0.56, 0.42, 0.04, 0.42, stdColors('#4C4946', '#333', '#5E5B57'));
      addBox(hobX + 0.35, counterTopY + 0.06, zPos + 1.08, 0.36, 0.04, 0.36, stdColors('#4C4946', '#333', '#5E5B57'));
      addBox(hobX + 1.42, counterTopY + 0.06, zPos + 1.08, 0.36, 0.04, 0.36, stdColors('#4C4946', '#333', '#5E5B57'));

      // Sink + bronze gooseneck faucet
      if (sinkX !== null) {
        addBox(sinkX, counterTopY - 0.02, zPos + 0.36, 1.8, 0.06, 1.24, stdColors('#B7C0C5', '#8E979C', '#93A2AB'));
        addBox(sinkX + 0.85, counterTopY + 0.02, zPos + 0.16, 0.1, 0.95, 0.1, stdColors(palette.handle, palette.handle, palette.handle));
        addBox(sinkX + 0.85, counterTopY + 0.9, zPos + 0.16, 0.1, 0.1, 0.56, stdColors(palette.handle, palette.handle, palette.handle));
      }
    }

    function addSideWing(isRight, len) {
      if (len <= 2.1) return;
      const startZ = cz + baseD;
      const wingLen = len - baseD;
      const wx = isRight ? cx + W - baseD : cx;
      // Plinth + base + counter
      addBox(wx + (isRight ? 0.14 : 0.1), 0, startZ, baseD - 0.24, plinthH, wingLen - 0.08, plinthCol);
      addBox(wx, plinthH, startZ, baseD, baseH, wingLen, baseCabCol, doorAlpha);
      addBox(wx - (isRight ? 0.06 : 0), counterY, startZ, baseD + 0.06, counterT, wingLen + 0.04, counterCol);
      // Wall cabinets along side wing
      const wallX = isRight ? cx + W - wallCabD : cx;
      addBox(wallX, wallCabY, startZ, wallCabD, wallCabH, Math.max(2, wingLen - 1.2), wallCabCol, xray ? 0.3 : 1);
      addBox(wallX + (isRight ? 0.35 : 0.45), wallCabY - 0.045, startZ + 0.15, 0.18, 0.045, Math.max(1.5, wingLen - 1.5), glowCol, 0.95);

      const faceX = isRight ? wx - 0.015 : wx + baseD + 0.015;
      const mods = Math.max(2, Math.round(wingLen / 2.0));
      const mLen = wingLen / mods;
      for (let i = 1; i < mods; i++) {
        addLine([faceX, plinthH + 0.05, startZ + i * mLen], [faceX, counterY - 0.05, startZ + i * mLen], 'rgba(30,27,24,0.3)', 0.95);
      }
      if (xray) {
        // Highlight Magic Corner / 270° Carousel inside the corner junction!
        const jx = isRight ? cx + W - 1.7 : cx + 0.3;
        addBox(jx, plinthH + 0.42, cz + 0.32, 1.4, 0.16, 1.35, stdColors('#C99864', '#9A633A', '#E2B488'), 0.95);
        addBox(jx, plinthH + 1.32, cz + 0.32, 1.4, 0.16, 1.35, stdColors('#C99864', '#9A633A', '#E2B488'), 0.95);
        addLabel([jx + 0.7, counterTopY + 0.45, cz + 1.0], data.hasCornerHw ? 'Magic Corner' : 'Corner Carousel', 'accent');
      }
    }

    function addBarStool(sx, sz) {
      addBox(sx, 0, sz, 0.08, 1.95, 0.08, darkMetal);
      addBox(sx + 0.92, 0, sz, 0.08, 1.95, 0.08, darkMetal);
      addBox(sx, 0, sz + 0.92, 0.08, 1.95, 0.08, darkMetal);
      addBox(sx + 0.92, 0, sz + 0.92, 0.08, 1.95, 0.08, darkMetal);
      addBox(sx - 0.04, 1.95, sz - 0.04, 1.08, 0.18, 1.08, stdColors('#9A6F48', '#7D583B', '#B68A62'));
    }

    // ---- Assemble Selected Layout ----
    const tallSpace = data.tallUnits * 2.0;
    const backRunX = cx;
    const backRunW = W - tallSpace;
    const hobX = backRunX + Math.max(0.9, backRunW * 0.42 - 1.1);
    const sinkX = backRunW >= 7.5 ? backRunX + Math.max(0.5, backRunW * 0.12) : null;

    addLinearRunZBack(backRunX, backRunW, false, cz);
    addBackWallUnits(backRunX, backRunW, hobX - 0.1);
    addCooktopAndSink(hobX, sinkX, cz);

    if (data.tallUnits >= 1) addTallTower(cx + W - 2.0, cz);
    if (data.tallUnits >= 2) addTallTower(cx + W - 4.04, cz);

    if (data.layout === 'l-shape') {
      addSideWing(false, data.wingLeftFt);
    } else if (data.layout === 'u-shape') {
      addSideWing(false, data.wingLeftFt);
      addSideWing(true, data.wingRightFt);
    } else if (data.layout === 'parallel') {
      const oppZ = cz + D - baseD;
      // Foreground galley run
      addLinearRunZBack(cx, W, false, oppZ);
      addCooktopAndSink(cx + W * 0.48 - 1.1, null, oppZ);
      addLabel([cx + W / 2, 0.25, cz + baseD + 2.1], '4.2 ft Walkable Galley Aisle', 'dim');
    } else if (data.layout === 'island') {
      const ix = -data.islandFt / 2;
      const iz = cz + D - data.islandDepth;
      addLinearRunZBack(ix, data.islandFt, true, iz);
      // Bar stools tucked on the front side
      const stoolCount = data.islandFt >= 7.2 ? 3 : 2;
      const step = data.islandFt / (stoolCount + 1);
      for (let i = 1; i <= stoolCount; i++) {
        addBarStool(ix + i * step - 0.5, iz + data.islandDepth + 0.18);
      }
      addLabel([0, counterTopY + 0.45, iz + data.islandDepth / 2], `Waterfall Island · ${data.islandFt} ft`, 'accent');
    }

    // Floating 3D architectural dimension ticks on the floor
    const dimY = 0.05;
    const fz = cz + D + 0.72;
    addLine([cx, dimY, fz], [cx + W, dimY, fz], '#9A633A', 1.4);
    addLine([cx, dimY, fz - 0.22], [cx, dimY, fz + 0.22], '#9A633A', 1.4);
    addLine([cx + W, dimY, fz - 0.22], [cx + W, dimY, fz + 0.22], '#9A633A', 1.4);
    addLabel([0, 0.15, fz + 0.42], `${W.toFixed(1)} ft width`, 'accent');

    const fx = cx + W + 0.78;
    addLine([fx, dimY, cz], [fx, dimY, cz + D], '#5A524A', 1.3);
    addLine([fx - 0.22, dimY, cz], [fx + 0.22, dimY, cz], '#5A524A', 1.3);
    addLine([fx - 0.22, dimY, cz + D], [fx + 0.22, dimY, cz + D], '#5A524A', 1.3);
    addLabel([fx + 0.48, 0.15, 0], `${D.toFixed(1)} ft depth`, 'dim');

    return { boxes, lines, labels, bounds: { W, D, H: wallH } };
  }

  /**
   * Projects 3D world coordinates using an orbital perspective camera.
   */
  function createCameraProjector(cam, viewW, viewH) {
    const yaw = cam.yaw;
    const pitch = cam.pitch;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    const targetY = 3.2;
    const dist = cam.dist;
    const fov = Math.min(viewW, viewH) * 1.18;

    return function project(p) {
      const px = p[0];
      const py = p[1] - targetY;
      const pz = p[2];

      // Rotate around Y axis (yaw)
      const x1 = px * cosY - pz * sinY;
      const z1 = px * sinY + pz * cosY;
      // Rotate around X axis (pitch)
      const y2 = py * cosP - z1 * sinP;
      const z2 = py * sinP + z1 * cosP;

      const camZ = dist - z2;
      const safeZ = Math.max(1.2, camZ);
      const scale = fov / safeZ;
      return {
        x: viewW / 2 + x1 * scale,
        y: viewH * 0.54 - y2 * scale,
        z: safeZ
      };
    };
  }

  // Face index definitions (counter-clockwise outward winding)
  const FACE_DEFS = [
    { key: 'pz', verts: [4, 5, 6, 7], n: [0, 0, 1], light: 0.96 },
    { key: 'nz', verts: [1, 0, 3, 2], n: [0, 0, -1], light: 0.72 },
    { key: 'px', verts: [5, 1, 2, 6], n: [1, 0, 0], light: 0.86 },
    { key: 'nx', verts: [0, 4, 7, 3], n: [-1, 0, 0], light: 0.78 },
    { key: 'py', verts: [7, 6, 2, 3], n: [0, 1, 0], light: 1.06 },
    { key: 'ny', verts: [0, 1, 5, 4], n: [0, -1, 0], light: 0.58 }
  ];

  function drawSceneToCanvas(ctx, vw, vh, data, palette, cam, xray, drawLabels = true, eveningMode = false) {
    const bg = ctx.createLinearGradient(0, 0, 0, vh);
    if (eveningMode) {
      bg.addColorStop(0, '#1D1916');
      bg.addColorStop(0.55, '#2A231E');
      bg.addColorStop(1, '#3A3027');
    } else {
      bg.addColorStop(0, '#F5EFE6');
      bg.addColorStop(0.6, '#EAE2D5');
      bg.addColorStop(1, '#DFD5C5');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, vw, vh);

    const scene = buildKitchenScene(data, palette, xray);
    const project = createCameraProjector(cam, vw, vh);

    const camX = -Math.sin(cam.yaw) * Math.cos(cam.pitch) * cam.dist;
    const camY = 3.2 + Math.sin(cam.pitch) * cam.dist;
    const camZ = Math.cos(cam.yaw) * Math.cos(cam.pitch) * cam.dist;
    const envDim = eveningMode ? 0.56 : 1.0;

    const drawList = [];

    for (const b of scene.boxes) {
      const x0 = b.x, y0 = b.y, z0 = b.z;
      const x1 = b.x + b.w, y1 = b.y + b.h, z1 = b.z + b.d;
      const raw = [
        [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
        [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]
      ];
      const proj = raw.map(project);

      for (const f of FACE_DEFS) {
        const v0 = raw[f.verts[0]];
        const v1 = raw[f.verts[1]];
        const v2 = raw[f.verts[2]];
        const v3 = raw[f.verts[3]];
        const mx = (v0[0] + v1[0] + v2[0] + v3[0]) * 0.25;
        const my = (v0[1] + v1[1] + v2[1] + v3[1]) * 0.25;
        const mz = (v0[2] + v1[2] + v2[2] + v3[2]) * 0.25;

        const vx = camX - mx;
        const vy = camY - my;
        const vz = camZ - mz;
        const dot = vx * f.n[0] + vy * f.n[1] + vz * f.n[2];
        if (b.alpha >= 0.99 && dot <= 0) continue;

        const pv = f.verts.map((idx) => proj[idx]);
        const avgZ = (pv[0].z + pv[1].z + pv[2].z + pv[3].z) * 0.25;
        const isLed = b.colors.pz === '#FBE6BF';
        const sheenBoost = f.key === 'pz' ? palette.sheen * Math.max(0, Math.sin(cam.yaw + 0.6)) : 0;
        const lightMult = isLed ? (eveningMode ? 1.18 : 1.04) : (f.light + sheenBoost) * envDim;
        const color = shadeColor(b.colors[f.key], lightMult, b.alpha);
        drawList.push({ type: 'face', z: avgZ + (b.tag === 'floor' ? 50 : 0) + (b.alpha < 1 ? -0.05 : 0), pv, color, alpha: b.alpha, isLed });
      }
    }

    drawList.sort((a, b) => b.z - a.z);

    for (const item of drawList) {
      ctx.beginPath();
      ctx.moveTo(item.pv[0].x, item.pv[0].y);
      ctx.lineTo(item.pv[1].x, item.pv[1].y);
      ctx.lineTo(item.pv[2].x, item.pv[2].y);
      ctx.lineTo(item.pv[3].x, item.pv[3].y);
      ctx.closePath();
      if (item.isLed && eveningMode) {
        ctx.shadowColor = '#FFD48A';
        ctx.shadowBlur = 18;
      }
      ctx.fillStyle = item.color;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = item.alpha < 1 ? 'rgba(30,27,24,0.24)' : eveningMode ? 'rgba(255,240,215,0.08)' : 'rgba(30,27,24,0.09)';
      ctx.lineWidth = item.alpha < 1 ? 0.8 : 0.6;
      ctx.stroke();
    }

    for (const l of scene.lines) {
      const pa = project(l.a);
      const pb = project(l.b);
      ctx.beginPath();
      if (l.dash) ctx.setLineDash(l.dash);
      else ctx.setLineDash([]);
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.strokeStyle = eveningMode && l.color === 'rgba(30,27,24,0.06)' ? 'rgba(255,235,205,0.08)' : l.color;
      ctx.lineWidth = l.width;
      ctx.stroke();
    }
    ctx.setLineDash([]);

    if (!drawLabels) return;
    ctx.font = '600 11px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const lbl of scene.labels) {
      const p = project(lbl.pos);
      const tw = ctx.measureText(lbl.text).width + 14;
      const th = 20;
      ctx.fillStyle = lbl.tone === 'accent' ? 'rgba(30, 27, 24, 0.88)' : eveningMode ? 'rgba(255, 244, 224, 0.92)' : 'rgba(250, 247, 242, 0.9)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(p.x - tw / 2, p.y - th / 2, tw, th, 4);
      else ctx.rect(p.x - tw / 2, p.y - th / 2, tw, th);
      ctx.fill();
      ctx.fillStyle = lbl.tone === 'accent' ? '#F4CCA6' : '#3A342E';
      ctx.fillText(lbl.text, p.x, p.y + 0.5);
    }
  }

  function renderLayoutThumbnail(canvas, config) {
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const vw = 260;
    const vh = 165;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = vw * dpr;
    canvas.height = vh * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const data = computeLayoutData(config);
    const palette = FINISH_PALETTES[config.finish] || FINISH_PALETTES.laminate;
    const maxDim = Math.max(data.footprintW, data.footprintD);
    const yaw = config.layout === 'u-shape' ? 0.08 : config.layout === 'parallel' ? -0.4 : -0.56;
    const pitch = config.layout === 'u-shape' || config.layout === 'parallel' ? 0.62 : 0.48;
    const dist = clamp(maxDim * 1.9 + 4.5, 19, 34);
    drawSceneToCanvas(ctx, vw, vh, data, palette, { yaw, pitch, dist }, false, false);
  }

  function createKitchen3DViewer(canvas, onDataUpdate) {
    if (!canvas || !canvas.getContext) return null;
    const ctx = canvas.getContext('2d');

    const cam = {
      yaw: -0.58,
      pitch: 0.44,
      dist: 24.5,
      targetYaw: -0.58,
      targetPitch: 0.44,
      targetDist: 24.5
    };

    let currentConfig = { layout: 'l-shape', sqft: 95, finish: 'laminate', pack: 'softclose' };
    let currentData = computeLayoutData(currentConfig);
    let xray = false;
    let eveningMode = false;
    let autoRotate = true;
    let rafId = null;
    let lastTs = 0;

    // Pointer / touch tracking
    const pointers = new Map();
    let lastPinchDist = 0;
    let isDragging = false;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function fitDistance(layout) {
      const maxDim = Math.max(currentData.footprintW, currentData.footprintD);
      const isNarrow = canvas.getBoundingClientRect().width < 520;
      const base = maxDim * (isNarrow ? 2.15 : 1.72) + (layout === 'island' ? 3.5 : 3.2);
      return clamp(base, 17, 36);
    }

    function render(ts = 0) {
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;

      if (autoRotate && !isDragging && pointers.size === 0) {
        cam.targetYaw += dt * 0.14;
      }

      cam.yaw += (cam.targetYaw - cam.yaw) * 0.16;
      cam.pitch += (cam.targetPitch - cam.pitch) * 0.16;
      cam.dist += (cam.targetDist - cam.dist) * 0.16;

    if (lastTs === 0 || Math.abs(canvas.width - Math.round((canvas.getBoundingClientRect().width || 0) * Math.min(window.devicePixelRatio || 1, 2))) > 4) {
        resize();
      }
      const rect = canvas.getBoundingClientRect();
      const vw = rect.width || 640;
      const vh = rect.height || 400;
      const palette = FINISH_PALETTES[currentConfig.finish] || FINISH_PALETTES.laminate;
      drawSceneToCanvas(ctx, vw, vh, currentData, palette, cam, xray, true, eveningMode);

      rafId = requestAnimationFrame(render);
    }

    // Pointer / touch orbit & pinch-to-zoom
    canvas.addEventListener('pointerdown', (e) => {
      try { canvas.setPointerCapture(e.pointerId); } catch {}
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      isDragging = true;
      autoRotate = false;
      if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!pointers.has(e.pointerId)) return;
      const prev = pointers.get(e.pointerId);
      const curr = { x: e.clientX, y: e.clientY };
      pointers.set(e.pointerId, curr);

      if (pointers.size === 1) {
        const dx = curr.x - prev.x;
        const dy = curr.y - prev.y;
        cam.targetYaw += dx * 0.008;
        cam.targetPitch = clamp(cam.targetPitch + dy * 0.006, 0.08, 1.38);
      } else if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        const d = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (lastPinchDist) {
          cam.targetDist = clamp(cam.targetDist - (d - lastPinchDist) * 0.06, 12, 40);
        }
        lastPinchDist = d;
      }
    });

    function releasePointer(e) {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) lastPinchDist = 0;
      if (pointers.size === 0) isDragging = false;
    }
    canvas.addEventListener('pointerup', releasePointer);
    canvas.addEventListener('pointercancel', releasePointer);

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      autoRotate = false;
      cam.targetDist = clamp(cam.targetDist + e.deltaY * 0.02, 12, 40);
    }, { passive: false });

    window.addEventListener('resize', resize);
    resize();
    if (onDataUpdate) onDataUpdate(currentData);
    rafId = requestAnimationFrame(render);

    return {
      update(config) {
        const layoutChanged = config.layout !== currentConfig.layout;
        currentConfig = { ...config };
        currentData = computeLayoutData(currentConfig);
        if (layoutChanged) {
          cam.targetDist = fitDistance(config.layout);
          if (config.layout === 'parallel') {
            cam.targetYaw = -0.35;
            cam.targetPitch = 0.56;
          } else if (config.layout === 'u-shape') {
            cam.targetYaw = 0.02;
            cam.targetPitch = 0.6;
          } else if (config.layout === 'island') {
            cam.targetYaw = -0.52;
            cam.targetPitch = 0.42;
          }
        }
        if (onDataUpdate) onDataUpdate(currentData);
      },
      setView(preset) {
        autoRotate = false;
        const d = fitDistance(currentConfig.layout);
        if (preset === 'iso') {
          cam.targetYaw = -0.58;
          cam.targetPitch = 0.44;
          cam.targetDist = d;
        } else if (preset === 'front') {
          cam.targetYaw = 0;
          cam.targetPitch = 0.09;
          cam.targetDist = d * 0.94;
        } else if (preset === 'top') {
          cam.targetYaw = 0;
          cam.targetPitch = 1.32;
          cam.targetDist = d * 1.05;
        }
      },
      zoom(delta) {
        autoRotate = false;
        cam.targetDist = clamp(cam.targetDist + delta, 12, 40);
      },
      toggleXray() {
        xray = !xray;
        return xray;
      },
      toggleLighting() {
        eveningMode = !eveningMode;
        return eveningMode;
      },
      toggleRotate() {
        autoRotate = !autoRotate;
        return autoRotate;
      },
      exportPng() {
        try {
          const url = canvas.toDataURL('image/png');
          const a = document.createElement('a');
          a.href = url;
          a.download = `skywood-${currentConfig.layout}-kitchen-3d.png`;
          a.click();
          return true;
        } catch {
          return false;
        }
      },
      getData() {
        return currentData;
      },
      destroy() {
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
      }
    };
  }

  window.SKYWOOD_3D = { createKitchen3DViewer, computeLayoutData, renderLayoutThumbnail };
})();
