import React from 'react';
import {PersistentMasteryState} from './masterySystem';
import {
  DifficultyId,
  ExtractionArenaId,
  OperativeId,
  OutfitId,
} from './types';

export interface ExtractionDeployModalProps {
  selectedOperative: OperativeId;
  onSelectOperative: (op: OperativeId) => void;
  selectedDifficulty: DifficultyId;
  onSelectDifficulty: (diff: DifficultyId) => void;
  selectedOutfits?: Record<OperativeId, OutfitId>;
  onSelectOutfit?: (opId: OperativeId, outfit: OutfitId) => void;
  masteryState?: PersistentMasteryState;
  onLaunch: (
    arenaId: ExtractionArenaId,
    opId: OperativeId,
    diffId: DifficultyId,
    outfitId?: OutfitId,
  ) => void;
  onClose: () => void;
  assets?: Record<string, HTMLImageElement | null>;
}

/** @deprecated Extraction UI removed in Phase 3; pending Phase 4 file deletion. */
export const ExtractionDeployModal: React.FC<
  ExtractionDeployModalProps
> = () => null;
