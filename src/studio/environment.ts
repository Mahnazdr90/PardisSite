import * as THREE from 'three';

export interface Environment {
  scene: THREE.Scene;
  dispose(): void;
}

/**
 * A jewellery light tent, built from emissive cards: a warm shell, one large
 * key softbox, a cool fill, a thin rim strip for edge highlights and two black
 * flags that give polished metal something dark to reflect.
 *
 * The scene is only ever rendered into a PMREM cube map, from the origin.
 */
export function buildEnvironment(floor: THREE.ColorRepresentation, floorGain: number): Environment {
  const scene = new THREE.Scene();
  const owned: Array<{ dispose(): void }> = [];

  const emit = (color: THREE.ColorRepresentation, gain: number) => {
    const material = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    material.color.multiplyScalar(gain);
    owned.push(material);
    return material;
  };

  const card = (
    color: THREE.ColorRepresentation,
    gain: number,
    width: number,
    height: number,
    at: [number, number, number],
  ) => {
    const geometry = new THREE.PlaneGeometry(width, height);
    owned.push(geometry);
    const mesh = new THREE.Mesh(geometry, emit(color, gain));
    mesh.position.set(...at);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  };

  const shell = new THREE.SphereGeometry(48, 32, 16);
  owned.push(shell);
  scene.add(new THREE.Mesh(shell, emit('#cbbcab', 0.42)));

  card(floor, floorGain, 96, 96, [0, -10, 0]);
  card('#fff3e3', 3, 28, 28, [0, 17, 0]); // overhead wash
  card('#fff6ec', 1.3, 36, 18, [0, 4, 24]); // front fill, behind the camera
  card('#fff0da', 12, 9, 14, [-12, 9, 12]); // key softbox
  card('#edf1ff', 2.6, 6, 13, [15, 1.5, 10]); // cool fill
  card('#ffffff', 16, 2, 20, [11, 10, -13]); // rim strip
  card('#ffe6cc', 4, 14, 1.6, [0, -4, 16]); // low kicker
  card('#000000', 1, 12, 22, [-19, 0, -6]); // flag
  card('#000000', 1, 11, 9, [5, -2, -19]); // flag

  return {
    scene,
    dispose() {
      owned.forEach((resource) => resource.dispose());
    },
  };
}
