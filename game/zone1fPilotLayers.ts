import zone1fPropsJson from '../assets/images/zone_1f_props_atlas.json';
import zone1fExtPropsJson from '../assets/images/zone_1f_props_ext_atlas.json';
import zoneB1PropsJson from '../assets/images/zone_b1_props_atlas.json';
import zoneB2PropsJson from '../assets/images/zone_b2_props_atlas.json';
import {RoomDefinition} from './types';

interface PropFrameRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const ATLAS_FRAMES: Record<string, Record<string, PropFrameRect>> = {
  zone_1f_props_atlas: (zone1fPropsJson as {frames: Record<string, PropFrameRect>}).frames,
  zone_1f_props_ext_atlas: (zone1fExtPropsJson as {frames: Record<string, PropFrameRect>}).frames,
  zone_b1_props_atlas: (zoneB1PropsJson as {frames: Record<string, PropFrameRect>}).frames,
  zone_b2_props_atlas: (zoneB2PropsJson as {frames: Record<string, PropFrameRect>}).frames,
};

type RoomObstacle = RoomDefinition['obstacles'][number];

function isLayeredFacilityRoom(room: RoomDefinition): boolean {
  if (room.id === 'training_range' || room.id.startsWith('dev_')) return false;
  return (
    room.floor === '1F' ||
    room.floor === 'B1' ||
    room.floor === 'B2' ||
    room.id === 'sector_00'
  );
}

export function drawZone1fPilotFloor(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  assets: Record<string, HTMLImageElement | null>,
): boolean {
  if (!isLayeredFacilityRoom(room)) return false;

  const tileKey =
    room.floor === 'B2' || room.id === 'sector_00'
      ? 'zone_b2_base_tile'
      : room.floor === 'B1'
        ? 'zone_b1_base_tile'
        : 'zone_1f_base_tile';

  const tileImg = assets[tileKey];
  if (!tileImg || !tileImg.complete || tileImg.naturalWidth <= 0) return false;

  const tileSize = 256;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, room.width, room.height);
  ctx.clip();

  for (let ty = 0; ty < room.height; ty += tileSize) {
    for (let tx = 0; tx < room.width; tx += tileSize) {
      ctx.drawImage(tileImg, tx, ty, tileSize, tileSize);
    }
  }

  // Per-room Zone Visual Bible atmosphere wash
  if (room.id === 'breakroom' || room.id === 'b2_saferoom') {
    ctx.fillStyle = 'rgba(245, 158, 11, 0.08)';
    ctx.fillRect(0, 0, room.width, room.height);
  } else if (room.id === 'b1_darkroom') {
    ctx.fillStyle = 'rgba(220, 38, 38, 0.16)';
    ctx.fillRect(0, 0, room.width, room.height);
  } else if (room.id === 'atrium' || room.id === 'f1_study') {
    const grad = ctx.createRadialGradient(
      room.width * 0.5,
      room.height * 0.45,
      40,
      room.width * 0.5,
      room.height * 0.45,
      room.width * 0.55,
    );
    grad.addColorStop(0, 'rgba(245, 158, 11, 0.09)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0.18)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, room.width, room.height);
  } else if (room.id === 'greenhouse') {
    ctx.fillStyle = 'rgba(20, 83, 45, 0.18)';
    ctx.fillRect(0, 0, room.width, room.height);
    const propsImg = assets['zone_1f_props_atlas'];
    const floraRect = ATLAS_FRAMES.zone_1f_props_atlas['grn_flora_cluster'];
    if (propsImg && propsImg.complete && propsImg.naturalWidth > 0 && floraRect) {
      const spots = [
        {x: 110, y: 120, s: 0.42},
        {x: room.width - 130, y: 130, s: 0.38},
        {x: 130, y: room.height - 110, s: 0.4},
        {x: room.width - 140, y: room.height - 115, s: 0.44},
      ];
      for (const sp of spots) {
        const dw = floraRect.w * sp.s;
        const dh = floraRect.h * sp.s;
        ctx.drawImage(
          propsImg,
          floraRect.x,
          floraRect.y,
          floraRect.w,
          floraRect.h,
          sp.x - dw * 0.5,
          sp.y - dh * 0.5,
          dw,
          dh,
        );
      }
    }
  } else if (room.id === 'medical' || room.id === 'b1_operating_theater' || room.id === 'b1_surgical_prep') {
    ctx.fillStyle = 'rgba(20, 184, 166, 0.08)';
    ctx.fillRect(0, 0, room.width, room.height);
  } else if (room.id === 'f1_pharmacy' || room.id === 'b2_cryolab' || room.id === 'b2_cryo_vault' || room.id === 'b2_ring_corridor') {
    ctx.fillStyle = 'rgba(34, 211, 238, 0.10)';
    ctx.fillRect(0, 0, room.width, room.height);
  } else if (room.id === 'b2_tunnels') {
    ctx.fillStyle = 'rgba(132, 204, 22, 0.10)';
    ctx.fillRect(0, 0, room.width, room.height);
  } else if (room.id === 'b2_reactor' || room.id === 'b2_elevator') {
    const grad = ctx.createRadialGradient(
      room.width * 0.5,
      room.height * 0.5,
      36,
      room.width * 0.5,
      room.height * 0.5,
      room.width * 0.58,
    );
    grad.addColorStop(0, 'rgba(34, 211, 238, 0.10)');
    grad.addColorStop(0.65, 'rgba(239, 68, 68, 0.08)');
    grad.addColorStop(1, 'rgba(6, 9, 15, 0.24)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, room.width, room.height);
  } else if (room.id === 'b1_flooded_corridor') {
    ctx.fillStyle = 'rgba(13, 148, 136, 0.14)';
    ctx.fillRect(0, 0, room.width, room.height);
  } else {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
    ctx.fillRect(0, 0, room.width, room.height);
  }

  ctx.restore();
  return true;
}

function resolvePropAtlasEntry(
  obsId: string,
  roomId: string,
): {atlasKey: string; propKey: string; scalePad?: number} | null {
  // Safe Room CRT Terminals across all floors
  if (obsId.includes('crt_terminal')) {
    return {atlasKey: 'zone_1f_props_ext_atlas', propKey: 'obs_crt_terminal'};
  }
  if (obsId.includes('workbench')) {
    return {atlasKey: 'zone_1f_props_ext_atlas', propKey: 'brk_workbench'};
  }

  // Floor 1F
  if (roomId === 'reception') {
    if (obsId === 'rec_guard_booth') return {atlasKey: 'zone_1f_props_atlas', propKey: 'rec_guard_booth'};
    if (obsId === 'rec_booth_glass_n') return {atlasKey: 'zone_1f_props_atlas', propKey: 'rec_booth_glass_n'};
    if (obsId === 'rec_turret_barricade') return {atlasKey: 'zone_1f_props_atlas', propKey: 'rec_turret_barricade'};
  } else if (roomId === 'f1_toolshed') {
    if (obsId === 'shed_pump_n' || obsId.startsWith('shed_cratestack_')) {
      return {atlasKey: 'zone_1f_props_ext_atlas', propKey: 'shed_pump_n'};
    }
  } else if (roomId === 'atrium') {
    if (obsId === 'obs_emblem_statue') return {atlasKey: 'zone_1f_props_atlas', propKey: 'obs_emblem_statue'};
    if (obsId === 'obs_b1_elevator') return {atlasKey: 'zone_1f_props_atlas', propKey: 'obs_b1_elevator'};
    if (obsId.startsWith('atr_pillar_')) return {atlasKey: 'zone_1f_props_atlas', propKey: 'atr_pillar_nw', scalePad: 1.45};
  } else if (roomId === 'greenhouse') {
    if (obsId.startsWith('grn_west_planter_')) return {atlasKey: 'zone_1f_props_atlas', propKey: 'grn_west_planter'};
    if (obsId.startsWith('grn_south_planter_')) return {atlasKey: 'zone_1f_props_atlas', propKey: 'grn_south_planter'};
  } else if (roomId === 'medical') {
    if (obsId.startsWith('med_gurney_')) return {atlasKey: 'zone_1f_props_ext_atlas', propKey: 'med_gurney_bay'};
    if (obsId === 'med_cabinet_n') return {atlasKey: 'zone_1f_props_ext_atlas', propKey: 'phm_rack_w'};
  } else if (roomId === 'f1_pharmacy') {
    if (obsId.startsWith('phm_rack_') || obsId === 'obs_f107_vault') {
      return {atlasKey: 'zone_1f_props_ext_atlas', propKey: 'phm_rack_w'};
    }
  } else if (roomId === 'f1_quarantine') {
    if (obsId.startsWith('quar_l_wall_')) return {atlasKey: 'zone_1f_props_ext_atlas', propKey: 'quar_l_wall'};
  } else if (roomId === 'f1_study') {
    if (obsId.startsWith('study_shelf_')) return {atlasKey: 'zone_1f_props_ext_atlas', propKey: 'study_shelf'};
  } else if (roomId === 'security') {
    if (obsId === 'sec_cctv_desk' || obsId === 'sec_ops_console') {
      return {atlasKey: 'zone_1f_props_ext_atlas', propKey: 'sec_cctv_desk'};
    }
  } else if (roomId === 'f1_armory') {
    if (obsId.startsWith('arm1f_rack_') || obsId === 'arm1f_cage_east') {
      return {atlasKey: 'zone_1f_props_ext_atlas', propKey: 'arm1f_rack'};
    }
  }

  // Floor B1
  if (obsId.includes('lift_housing')) {
    return {atlasKey: 'zone_b2_props_atlas', propKey: 'b201_lift_housing'};
  }
  if (roomId === 'b1_airlock' || roomId === 'b1_duct') {
    if (obsId.includes('decon_wall') || obsId.includes('pipe_core') || obsId.includes('duct_baffle')) {
      return {atlasKey: 'zone_b1_props_atlas', propKey: 'b101_decon_wall'};
    }
  } else if (roomId === 'b1_darkroom') {
    if (obsId === 'drk_developing_trays') return {atlasKey: 'zone_b1_props_atlas', propKey: 'drk_developing_trays'};
  } else if (roomId === 'b1_autopsy') {
    if (obsId.startsWith('b105_slab_')) return {atlasKey: 'zone_b1_props_atlas', propKey: 'b105_slab'};
    if (obsId.includes('bench')) return {atlasKey: 'zone_b1_props_atlas', propKey: 'drk_developing_trays'};
  } else if (roomId === 'b1_morgue') {
    if (obsId.startsWith('mrg_table_')) return {atlasKey: 'zone_b1_props_atlas', propKey: 'b105_slab'};
    if (obsId === 'mrg_cryo_vaults') return {atlasKey: 'zone_b1_props_atlas', propKey: 'mrg_cryo_vaults'};
  } else if (roomId === 'b1_generator' || roomId === 'b1_pump_bay') {
    if (obsId.startsWith('gen_turbine_') || obsId.startsWith('b108_pump_')) {
      return {atlasKey: 'zone_b1_props_atlas', propKey: 'gen_turbine'};
    }
  } else if (roomId === 'b1_watchpost' || roomId === 'b1_archive_vault') {
    if (obsId === 'b109_booth_desk' || obsId === 'b110_diagnostic_terminal') {
      return {atlasKey: 'zone_b1_props_atlas', propKey: 'b109_booth_desk'};
    }
    if (obsId.startsWith('b110_rack_')) return {atlasKey: 'zone_1f_props_ext_atlas', propKey: 'phm_rack_w'};
  } else if (roomId === 'b1_flooded_corridor') {
    if (obsId.startsWith('b111_loop_island_') || obsId.startsWith('b111_pillar_')) {
      return {atlasKey: 'zone_b1_props_atlas', propKey: 'b111_loop_island'};
    }
  } else if (roomId === 'b1_operating_theater' || roomId === 'b1_surgical_prep') {
    if (obsId === 'b112_surg_table' || obsId === 'b113_crash_cart') {
      return {atlasKey: 'zone_b1_props_atlas', propKey: 'b112_surg_table'};
    }
    if (obsId === 'b112_thorne_console') return {atlasKey: 'zone_b1_props_atlas', propKey: 'b109_booth_desk'};
  } else if (roomId === 'b1_warden_bay') {
    if (obsId === 'b114_stasis_cylinder') return {atlasKey: 'zone_b1_props_atlas', propKey: 'b114_stasis_cylinder'};
    if (obsId === 'b114_spec_console') return {atlasKey: 'zone_b1_props_atlas', propKey: 'b109_booth_desk'};
    if (obsId.startsWith('b114_pillar_')) return {atlasKey: 'zone_1f_props_atlas', propKey: 'atr_pillar_nw', scalePad: 1.45};
  }

  // Floor B2 & Sector 00
  if (roomId === 'b2_reagent_store' || roomId === 'b2_cryo_vault') {
    if (obsId.includes('rack') || obsId.includes('locker_bank')) {
      return {atlasKey: 'zone_b2_props_atlas', propKey: 'b204_rack'};
    }
  } else if (roomId === 'b2_cryolab') {
    if (obsId === 'cry_synthesizer' || obsId === 'cry_manifold_sw') {
      return {atlasKey: 'zone_b2_props_atlas', propKey: 'cry_synthesizer'};
    }
    if (obsId === 'cry_terminal_nw') return {atlasKey: 'zone_b2_props_atlas', propKey: 'b210_master_console'};
  } else if (roomId === 'b2_tunnels') {
    if (obsId.includes('sludge_channel') || obsId.includes('acid_chasm')) {
      return {atlasKey: 'zone_b2_props_atlas', propKey: 'b207_acid_chasm'};
    }
  } else if (roomId === 'b2_ventilation_bay') {
    if (obsId.startsWith('b208_turbine_')) return {atlasKey: 'zone_b2_props_atlas', propKey: 'b208_turbine'};
  } else if (roomId === 'b2_incubation_bay') {
    if (obsId.startsWith('b209_obs_glass_')) return {atlasKey: 'zone_b2_props_atlas', propKey: 'b209_obs_glass'};
  } else if (roomId === 'b2_control_bridge' || roomId === 'b2_elevator') {
    if (obsId === 'b210_master_console' || obsId === 'ext_console_housing') {
      return {atlasKey: 'zone_b2_props_atlas', propKey: 'b210_master_console'};
    }
    if (obsId.startsWith('b210_side_rack_')) return {atlasKey: 'zone_b2_props_atlas', propKey: 'b212_master_server'};
  } else if (roomId === 'b2_data_archive' || roomId === 'sector_00') {
    if (obsId.includes('server') || obsId === 's00_aegis_cage') {
      return {atlasKey: 'zone_b2_props_atlas', propKey: 'b212_master_server'};
    }
  } else if (roomId === 'b2_reactor' || roomId === 'b2_coolant_tower' || roomId === 'b2_ring_corridor') {
    if (obsId === 'rea_core_vessel') {
      return {atlasKey: 'zone_b2_props_atlas', propKey: 'rea_oct', scalePad: 1.24};
    }
    if (obsId.startsWith('b214_nitrogen_tank_') || obsId === 'b211_inner_hub') {
      return {atlasKey: 'zone_b2_props_atlas', propKey: 'rea_oct', scalePad: 1.15};
    }
  }

  return null;
}

export function drawZone1fPilotLandmarkProp(
  ctx: CanvasRenderingContext2D,
  obs: RoomObstacle,
  roomId: string,
  assets: Record<string, HTMLImageElement | null>,
): boolean {
  const entry = resolvePropAtlasEntry(obs.id, roomId);
  if (!entry) return false;
  const propsImg = assets[entry.atlasKey];
  const rect = ATLAS_FRAMES[entry.atlasKey]?.[entry.propKey];
  if (!propsImg || !propsImg.complete || propsImg.naturalWidth <= 0 || !rect) {
    return false;
  }

  const padW = entry.scalePad ?? 1.12;
  const targetW = Math.max(48, obs.w * padW);
  const scale = targetW / Math.max(1, rect.w);
  const drawW = rect.w * scale;
  const drawH = rect.h * scale;
  const drawX = obs.x + obs.w * 0.5 - drawW * 0.5;
  const drawY = obs.y + obs.h - drawH;

  ctx.save();
  // Grounded multi-layer contact shadow beneath every landmark prop
  const cx = obs.x + obs.w * 0.5;
  const cy = obs.y + obs.h - 2;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, drawW * 0.48, Math.max(8, obs.h * 0.28), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 4, drawW * 0.56, Math.max(12, obs.h * 0.36), 0, 0, Math.PI * 2);
  ctx.fill();

  // Pulsing cyan/crimson radial core glow beneath B2-13 Reactor Centerpiece
  if (entry.propKey === 'rea_oct' && roomId === 'b2_reactor') {
    const coreGrad = ctx.createRadialGradient(cx, cy - drawH * 0.32, 10, cx, cy - drawH * 0.32, drawW * 0.72);
    coreGrad.addColorStop(0, 'rgba(34, 211, 238, 0.32)');
    coreGrad.addColorStop(0.55, 'rgba(239, 68, 68, 0.16)');
    coreGrad.addColorStop(1, 'rgba(6, 9, 15, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(cx, cy - drawH * 0.32, drawW * 0.72, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.drawImage(
    propsImg,
    rect.x,
    rect.y,
    rect.w,
    rect.h,
    drawX,
    drawY,
    drawW,
    drawH,
  );
  ctx.restore();
  return true;
}
