import { isLayerFill, TKlProject } from '../../kl-types';
import { THistoryEntryDataComposed, THistoryEntryLayerTile } from '../history.types';
import { canvasToLayerTiles } from './canvas-to-layer-tiles';
import { getNextLayerId } from '../get-next-layer-id';
import { BB } from '../../../bb/bb';

export function projectToComposed(project: TKlProject): THistoryEntryDataComposed {
    let activeLayerId = '';
    const layerMap = Object.fromEntries(
        project.layers.map((layer, index) => {
            const id = getNextLayerId();
            if (index === (project.activeLayerIndex ?? project.layers.length - 1)) {
                activeLayerId = id;
            }
            let tiles: THistoryEntryLayerTile[] = [];

            if (layer.image instanceof Array) {
                tiles = [...layer.image];
            } else {
                const canvas = (() => {
                    if (layer.image instanceof HTMLCanvasElement) {
                        return layer.image;
                    }
                    const canvas = BB.canvas(project.width, project.height);
                    const ctx = BB.ctx(canvas);
                    if (isLayerFill(layer.image)) {
                        ctx.fillStyle = layer.image.fill;
                        ctx.fillRect(0, 0, project.width, project.height);
                    } else {
                        ctx.drawImage(layer.image, 0, 0);
                    }
                    return canvas;
                })();
                tiles = canvasToLayerTiles(canvas);
            }

            return [
                id,
                {
                    name: layer.name,
                    opacity: layer.opacity,
                    isVisible: layer.isVisible,
                    mixModeStr: layer.mixModeStr,
                    hasClipping: layer.hasClipping,
                    index,
                    tiles,
                },
            ];
        }),
    );
    return {
        projectId: {
            value: project.projectId,
        },
        size: {
            width: project.width,
            height: project.height,
        },
        selection: {},
        activeLayerId,
        layerMap,
    };
}
