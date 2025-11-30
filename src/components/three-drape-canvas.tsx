"use client";

import { useEffect, useRef } from "react";
import { SmartCommentary } from "./smart-commentary";
import * as THREE from "three";

interface ThreeDrapeCanvasProps {
  tableDiameter: number;
  clothDiameter: number;
  zoom: number;
}

interface SceneRefs {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  table: THREE.Mesh;
  legs: THREE.Mesh[];
  cloth: THREE.Mesh;
  cap: THREE.Mesh;
}

export function ThreeDrapeCanvas({
  tableDiameter,
  clothDiameter,
  zoom,
}: ThreeDrapeCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<SceneRefs | null>(null);
  const overhang = (clothDiameter - tableDiameter) / 2;

  useEffect(() => {
    if (!mountRef.current || sceneRef.current) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf5f2eb);
    scene.fog = new THREE.Fog(0xf5f2eb, 5, 20);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountRef.current.appendChild(renderer.domElement);

    // Lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xffffff, 0.6);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(5, 10, 7);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    scene.add(dirLight);

    const group = new THREE.Group();
    scene.add(group);

    // Floor
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.15 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1;
    floor.receiveShadow = true;
    group.add(floor);

    // Table
    const tableMat = new THREE.MeshStandardMaterial({
      color: 0x5d4037,
      roughness: 0.5,
    });
    const tableGeo = new THREE.CylinderGeometry(1, 1, 0.1, 64);
    const table = new THREE.Mesh(tableGeo, tableMat);
    table.castShadow = true;
    table.receiveShadow = true;
    group.add(table);

    // Table Legs
    const legs: THREE.Mesh[] = [];
    const legGeo = new THREE.CylinderGeometry(0.06, 0.04, 1, 16);
    for (let i = 0; i < 4; i++) {
      const leg = new THREE.Mesh(legGeo, tableMat);
      const a = (i / 4) * Math.PI * 2;
      leg.position.set(Math.cos(a) * 0.6, -0.5, Math.sin(a) * 0.6);
      leg.castShadow = true;
      group.add(leg);
      legs.push(leg);
    }

    // Cloth Material - rich terracotta color
    const clothMat = new THREE.MeshStandardMaterial({
      color: 0xd95d39,
      roughness: 0.9,
      side: THREE.DoubleSide,
    });

    // Cloth Skirt
    const clothGeo = new THREE.CylinderGeometry(1, 1, 1, 64, 1, true);
    const cloth = new THREE.Mesh(clothGeo, clothMat);
    cloth.castShadow = true;
    cloth.receiveShadow = true;
    group.add(cloth);

    // Cloth Cap (top)
    const capGeo = new THREE.CircleGeometry(1, 64);
    const cap = new THREE.Mesh(capGeo, clothMat);
    cap.rotation.x = -Math.PI / 2;
    cap.position.y = 0.055;
    cap.receiveShadow = true;
    group.add(cap);

    sceneRef.current = { scene, camera, renderer, table, legs, cloth, cap };

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);
      group.rotation.y += 0.002;
      renderer.render(scene, camera);
    };
    animate();

    // Handle resize
    const handleResize = () => {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
      if (mountRef.current) {
        mountRef.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    if (!sceneRef.current) return;
    const { table, legs, cloth, cap, camera } = sceneRef.current;
    const tRad = tableDiameter / 2;
    const cRad = clothDiameter / 2;

    // Update Table Scale
    table.scale.set(tRad, 1, tRad);

    // Update Legs Positions
    legs.forEach((leg, i) => {
      const angle = (i / 4) * Math.PI * 2;
      const legR = tRad * 0.7;
      leg.position.set(Math.cos(angle) * legR, -0.5, Math.sin(angle) * legR);
    });

    // Camera zoom
    const dist = 6 / zoom;
    camera.position.set(0, dist * 0.6, dist);
    camera.lookAt(0, -0.3, 0);

    // Always show the cloth cap (top circle) sized to the CLOTH diameter
    // This way even when cloth is smaller than table, we see it centered on top
    cap.scale.set(cRad, cRad, 1);
    cap.position.y = 0.055;
    cap.visible = true;

    // Drape skirt - only show when cloth is larger than table
    if (overhang > 0) {
      const drop = overhang;
      const skirtRadTop = tRad;
      const skirtRadBot = tRad + drop * 0.2;

      cloth.geometry.dispose();
      const geo = new THREE.CylinderGeometry(
        skirtRadTop,
        skirtRadBot,
        drop,
        128,
        4,
        true
      );

      // Vertex displacement for realistic folds
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);

        const yNorm = 0.5 - y / drop;
        if (yNorm > 0) {
          const angle = Math.atan2(z, x);
          const freq = 12;
          const amp = 0.05 * yNorm * Math.min(1, drop);
          const currentR = Math.sqrt(x * x + z * z);
          const r = currentR + Math.sin(angle * freq) * amp;
          pos.setX(i, (x / currentR) * r);
          pos.setZ(i, (z / currentR) * r);
        }
      }
      geo.computeVertexNormals();
      cloth.geometry = geo;
      cloth.position.y = -drop / 2;
      cloth.visible = true;
    } else {
      // No drape - cloth is smaller than or equal to table
      cloth.visible = false;
    }
  }, [tableDiameter, clothDiameter, overhang, zoom]);

  return (
    <div className="w-full h-full relative">
      <SmartCommentary mode="reality" overhang={overhang} tOptMax={clothDiameter} />
      <div ref={mountRef} className="w-full h-full" />
    </div>
  );
}

